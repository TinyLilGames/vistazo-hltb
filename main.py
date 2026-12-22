# Vistazo's backend installs the Obsidiana theme it ships with into CSS Loader's themes folder, and
# looks up the user's wishlist deals on Steam's store (the home screen can't: the store's servers
# don't answer requests made from the Steam interface). Everything else runs in the frontend.
import asyncio
import re
import json
import os
import shutil
import time
import urllib.parse
import urllib.request

import decky

THEME = "Obsidiana"
BUNDLED = os.path.join(decky.DECKY_PLUGIN_DIR, "theme", THEME)
# CSS Loader keeps its themes here (css_utils.get_theme_path).
THEMES = os.path.join(decky.DECKY_HOME, "themes")


def _manifest(folder):
    try:
        with open(os.path.join(folder, "theme.json"), encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return None


def _version(manifest):
    # "v1.2" -> (1, 2); anything unreadable sorts first so a good copy replaces it.
    raw = str((manifest or {}).get("version", "")).lstrip("vV")
    try:
        return tuple(int(part) for part in raw.split("."))
    except ValueError:
        return ()


# ---------- Wishlist deals ----------

DEALS_MAX = 8  # the home shows the deepest discounts only
DEALS_CACHE_SECONDS = 30 * 60
_deals_cache = {}


def _get_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Vistazo)"})
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read().decode("utf-8"))


def _local_steamid():
    """The account Steam last signed in with, read from its own login file (when the UI can't tell us)."""
    home = os.path.expanduser("~")
    for root in (".steam/steam", ".local/share/Steam", ".steam/root"):
        try:
            with open(os.path.join(home, root, "config", "loginusers.vdf"), encoding="utf-8", errors="ignore") as f:
                text = f.read()
        except OSError:
            continue
        last = None
        for m in re.finditer(r'"(\d{17})"\s*\{(.*?)\}', text, re.S):
            if re.search(r'"MostRecent"\s*"1"', m.group(2)):
                return m.group(1)
            last = last or m.group(1)
        if last:
            return last
    return None


def _wishlist_ids(steamid):
    """The wishlist's app ids: Steam's current service first, the older page as a second try."""
    try:
        data = _get_json(
            "https://api.steampowered.com/IWishlistService/GetWishlist/v1/?"
            + urllib.parse.urlencode({"steamid": steamid})
        )
        ids = [int(i["appid"]) for i in (data.get("response") or {}).get("items", []) if i.get("appid")]
        if ids:
            return ids
    except Exception as e:
        decky.logger.warning("GetWishlist failed: %s", e)
    ids, page = [], 0
    while page < 20:
        data = _get_json(f"https://store.steampowered.com/wishlist/profiles/{steamid}/wishlistdata/?p={page}")
        if not isinstance(data, dict) or not data:
            break
        ids += [int(k) for k in data if str(k).isdigit()]
        page += 1
    return ids


def _wishlist_deals(steamid):
    """The wishlist's games that are on sale, deepest discount first. Needs a public wishlist."""
    appids = _wishlist_ids(steamid)
    found, failed = [], 0
    chunks = [appids[i : i + 40] for i in range(0, len(appids), 40)]
    for chunk in chunks:
        try:
            details = _get_json(
                "https://store.steampowered.com/api/appdetails?"
                + urllib.parse.urlencode({"appids": ",".join(map(str, chunk)), "filters": "price_overview"})
            )
        except Exception as e:
            failed += 1
            decky.logger.warning("Wishlist prices failed: %s", e)
            continue
        for appid, entry in details.items():
            price = ((entry or {}).get("data") or {})
            price = price.get("price_overview") if isinstance(price, dict) else None
            if price and int(price.get("discount_percent", 0)) > 0:
                found.append((int(appid), int(price["discount_percent"]), str(price.get("final_formatted", ""))))
        time.sleep(0.2)
    if chunks and failed == len(chunks):
        raise RuntimeError("the store did not answer")
    found.sort(key=lambda d: -d[1])
    deals = []
    for appid, percent, price in found[:DEALS_MAX]:
        name = f"App {appid}"
        try:
            info = _get_json(
                "https://store.steampowered.com/api/appdetails?"
                + urllib.parse.urlencode({"appids": appid, "filters": "basic"})
            )
            name = info[str(appid)]["data"]["name"]
        except Exception:
            pass
        deals.append({"appid": appid, "name": name, "percent": percent, "price": price})
        time.sleep(0.2)
    return {"status": "ready", "deals": deals, "count": len(appids)}


class Plugin:
    async def wishlist_deals(self, steamid):
        """{"status": "ready", "deals": [{appid, name, percent, price}], "count": wishlist size} or
        {"status": "error"}. Cached for a while: the home asks every time the store tab opens."""
        steamid = str(steamid or "")
        if not steamid.isdigit():
            steamid = _local_steamid() or ""
        if not steamid.isdigit():
            return {"status": "error", "deals": [], "count": 0, "reason": "no Steam account found"}
        cached = _deals_cache.get(steamid)
        if cached and time.time() - cached[0] < DEALS_CACHE_SECONDS:
            return cached[1]
        try:
            result = await asyncio.get_running_loop().run_in_executor(None, _wishlist_deals, steamid)
        except Exception as e:
            decky.logger.error("Wishlist deals failed: %s", e)
            return {"status": "error", "deals": [], "count": 0, "reason": str(e)[:80]}
        _deals_cache[steamid] = (time.time(), result)
        return result

    async def install_theme(self):
        """Copies the bundled theme when it is missing or older. Returns what happened:
        "fresh" (first copy), "updated", "current", "no-loader" (no CSS Loader themes folder),
        "foreign" (another theme with the same name) or "error"."""
        try:
            bundled = _manifest(BUNDLED)
            if bundled is None:
                return "error"
            if not os.path.isdir(THEMES):
                return "no-loader"
            target = os.path.join(THEMES, THEME)
            # A link would make the copy below write somewhere outside CSS Loader's themes folder.
            if os.path.islink(target):
                return "foreign"
            installed = _manifest(target)
            if os.path.exists(target) and installed is None:
                return "foreign"  # a folder with that name that isn't a readable theme: leave it
            if installed is not None and installed.get("author") != bundled.get("author"):
                return "foreign"
            if installed is not None and _version(installed) >= _version(bundled):
                return "current"
            # Copy file by file over the old version: config_USER.json, where CSS Loader keeps
            # the options the user chose, stays untouched. theme.json goes last, so a copy cut
            # short keeps the old version number and is tried again on the next start.
            shutil.copytree(BUNDLED, target, dirs_exist_ok=True,
                            ignore=lambda folder, names: ["theme.json"] if folder == BUNDLED else [])
            shutil.copy2(os.path.join(BUNDLED, "theme.json"), os.path.join(target, "theme.json"))
            decky.logger.info("Obsidiana %s installed", bundled.get("version"))
            return "fresh" if installed is None else "updated"
        except Exception as e:  # never break the plugin over the theme
            decky.logger.error("Obsidiana install failed: %s", e)
            return "error"

    async def _main(self):
        pass

    async def _unload(self):
        pass
