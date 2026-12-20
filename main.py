# Vistazo HLTB's backend. The interface and the lookups (how long to beat, player counts) run in the
# frontend; this file only delivers the colour theme into Steam's other windows (the quick access
# menu and the main menu are separate browser views) through Steam's local debugger, which Decky
# already needs.
import asyncio
import hashlib
import json
import time

import decky

try:
    import aiohttp
except ImportError:  # the theme then only reaches what the frontend can reach
    aiohttp = None

# ================================ colour theme ================================
CDP = "http://127.0.0.1:8080"
EVERY = 1   # seconds between looks for new windows (the menus are made when opened)
RECHECK = 20  # seconds between checks that the colours are still in a window already done

_vars = {}      # what the frontend last asked for ({} = no theme)
_status = {"tabs": [], "seen": [], "error": ""}
_task = None
_known = {}  # tab id -> (digest, when) of the windows already done


def _wanted(title):
    # The views CSS Loader's themes target: SP (main), QuickAccess and MainMenu.
    return title in ("SP", "Steam Big Picture Mode") or title.startswith(("QuickAccess", "MainMenu"))


async def _call(ws, counter, expression):
    counter[0] += 1
    mid = counter[0]
    await ws.send_json({"id": mid, "method": "Runtime.evaluate",
                        "params": {"expression": expression, "returnByValue": True}})
    while True:
        msg = await asyncio.wait_for(ws.receive(), timeout=8)
        if msg.type != aiohttp.WSMsgType.TEXT:
            raise RuntimeError("debugger connection closed")
        data = json.loads(msg.data)
        if data.get("id") == mid:
            return (data.get("result") or {}).get("result", {}).get("value")


def _check_js(digest):
    return f"(()=>document.documentElement.dataset.vzTheme==='{digest}')()"


# Colours go on the root element as inline properties (no stylesheet, no class names): Steam's own
# colours are variables (--gpSystem*, --gpColor-*, --gpBackground-*), so re-pointing them recolours
# every screen that reads them, and a Steam update does not rename them.
def _apply_js(variables, digest):
    return ("(()=>{const v=" + json.dumps(variables) + ";const r=document.documentElement;"
            "for(const e of [r,document.body]){if(!e)continue;"
            "for(const k in v)if(k!=='__css')e.style.setProperty(k,v[k],'important');}"
            "let s=document.getElementById('vz-theme-css');if(!s){s=document.createElement('style');s.id='vz-theme-css';(document.head||r).appendChild(s);}"
            "const ks=Object.keys(v).filter(k=>k!=='__css');s.textContent=(ks.length?'*,*::before,*::after{'+ks.map(k=>k+':'+v[k]+' !important;').join(' ')+'}\\n':'')+(v.__css||'');"
            "r.dataset.vzNames=JSON.stringify(Object.keys(v).filter(k=>k!=='__css'));"
            f"r.dataset.vzTheme='{digest}';return true;}})()")


def _remove_js():
    return ("(()=>{const r=document.documentElement;let n=[];"
            "try{n=JSON.parse(r.dataset.vzNames||'[]');}catch(e){}"
            "for(const e of [r,document.body]){if(!e)continue;for(const k of n)e.style.removeProperty(k);}"
            "const s=document.getElementById('vz-theme-css');if(s)s.remove();"
            "delete r.dataset.vzNames;delete r.dataset.vzTheme;return true;})()")


async def _sync(session):
    """Puts the current colours in every wanted window (or takes them out when there are none)."""
    variables = _vars
    digest = hashlib.sha1(json.dumps(variables, sort_keys=True).encode()).hexdigest()[:12]
    async with session.get(f"{CDP}/json", timeout=aiohttp.ClientTimeout(total=4)) as r:
        tabs = await r.json(content_type=None)
    ids = {t.get("id") for t in tabs}
    for gone in [k for k in _known if k not in ids]:
        del _known[gone]
    done = []
    _status["seen"] = [t.get("title", "") for t in tabs]
    for tab in tabs:
        url = tab.get("webSocketDebuggerUrl")
        title = tab.get("title", "")
        if not url or not _wanted(title):
            continue
        tid = tab.get("id", url)
        seen = _known.get(tid)
        if seen and seen[0] == digest and time.monotonic() - seen[1] < RECHECK:
            if variables:
                done.append(title)
            continue
        try:
            async with session.ws_connect(url, max_msg_size=0, timeout=6) as ws:
                counter = [0]
                if variables:
                    if not await _call(ws, counter, _check_js(digest)):
                        await _call(ws, counter, _apply_js(variables, digest))
                    done.append(title)
                else:
                    await _call(ws, counter, _remove_js())
                _known[tid] = (digest, time.monotonic())
        except Exception as e:  # one window failing must not stop the others
            decky.logger.warning("theme: %s: %s", title, e)
    _status["tabs"] = done
    _status["error"] = ""


async def _loop():
    if aiohttp is None:
        _status["error"] = "aiohttp is not available"
        return
    async with aiohttp.ClientSession() as session:
        while True:
            try:
                await _sync(session)
            except asyncio.CancelledError:
                raise
            except Exception as e:
                _status["error"] = str(e)[:120]
                decky.logger.warning("theme sync failed: %s", e)
            await asyncio.sleep(EVERY)


class Plugin:
    async def set_theme_vars(self, variables: dict):
        """The colours (CSS variable name -> value) the frontend built from the settings; {} = off."""
        global _vars
        _vars = {str(k): str(v) for k, v in (variables or {}).items()}
        return True

    async def theme_status(self):
        """Which Steam windows the colours were put in on the last check, for the settings screen."""
        return {"tabs": _status["tabs"], "seen": _status["seen"], "error": _status["error"]}

    async def _main(self):
        global _task
        _task = asyncio.get_event_loop().create_task(_loop())

    async def _unload(self):
        global _vars
        _vars = {}
        if _task:
            _task.cancel()
        if aiohttp is None:
            return
        try:
            async with aiohttp.ClientSession() as session:
                await _sync(session)  # takes the colours out of every window
        except Exception:
            pass
