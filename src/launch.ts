import { getHltbStats } from "./hltb";
import { t } from "./i18n";
import { isUnloaded } from "./lifecycle";
import { safe } from "./safe";
import { settings } from "./settings";

// A spinner (bottom right) and a progress bar with milestone dots (bottom left) laid over Steam's launching
// page, which the Clean Game Launch option has already made plain. It is see-through everywhere else, fades
// in quickly, and out when the game's window takes over or the launch ends. Off, or if anything goes wrong,
// Steam's own page is all there is.
declare const appStore: any;
declare const SteamClient: any;
declare const Router: any;

// What has been seen, for the line in settings: so a launch screen that does not appear can be told apart
// from one that is never asked to.
const debug = { reg: [false, false, false] as boolean[], events: [] as string[], error: "" };
const note = (s: string) => {
  debug.events = [`${new Date().toLocaleTimeString()} ${s}`, ...debug.events].slice(0, 4);
  console.log("[Vistazo] launch:", s);
};
export const launchStatus = () => ({ ...debug, shown: !!el });

const ID = "vz-launch";
const TIMEOUT = 90_000; // a launch that never ends must not leave the page up
const MIN_SHOWN = 2500; // opening a menu in the first moments should not drop the page

const CSS = `
#${ID} { position: fixed; inset: 0; z-index: 2147483000; background: transparent; color: #fff; overflow: hidden;
  pointer-events: none; opacity: 0; transition: opacity 320ms ease-out; font-family: inherit; }
#${ID}.on { opacity: 1; }
#${ID} .vzl-shade { position: absolute; left: 0; right: 0; bottom: 0; height: 30%;
  background: linear-gradient(to top, rgba(0,0,0,0.7), rgba(0,0,0,0)); }
#${ID} .vzl-info { position: absolute; left: 48px; bottom: 44px; width: min(46vw, 460px); display: flex; flex-direction: column; gap: 10px;
  opacity: 0; transform: translateY(14px); transition: opacity 500ms ease-out 120ms, transform 500ms ease-out 120ms; }
#${ID}.on .vzl-info { opacity: 1; transform: none; }
#${ID} .vzl-text { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: rgba(255,255,255,0.75); }
#${ID} .vzl-prog { display: flex; flex-direction: column; gap: 6px; opacity: 0; transition: opacity 400ms ease-out; }
#${ID} .vzl-prog.in { opacity: 1; }
#${ID} .vzl-track { position: relative; height: 12px; display: flex; align-items: center; }
#${ID} .vzl-bar { width: 100%; height: 6px; border-radius: 3px; background: rgba(255,255,255,0.2); overflow: hidden; }
#${ID} .vzl-bar > i { display: block; height: 100%; border-radius: 3px; background: var(--obs-accent, #b8f35a); }
#${ID} .vzl-dot { position: absolute; top: 50%; width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%;
  background: #fff; box-shadow: 0 0 0 2px rgba(0,0,0,0.5); }
#${ID} .vzl-spin { position: absolute; right: 48px; bottom: 44px; display: flex; align-items: center; gap: 12px;
  opacity: 0; transition: opacity 500ms ease-out 200ms; }
#${ID}.on .vzl-spin { opacity: 1; }
#${ID} .vzl-ring { width: 30px; height: 30px; border-radius: 50%; border: 3px solid rgba(255,255,255,0.25);
  border-top-color: var(--obs-accent, #b8f35a); animation: vzl-spin 0.9s linear infinite; }
@keyframes vzl-spin { to { transform: rotate(360deg); } }
`;

let el: HTMLElement | null = null;
let shownFor = 0;
let shownAt = 0;
let killer: number | undefined;
let removeTimer: number | undefined;
let ender: number | undefined;
let running = 0; // an app whose process has started: its window is about to take the screen

const overview = (appid: number): any => safe(() => appStore.GetAppOverviewByAppID(appid), null);

const hours = (h: number) => (h >= 10 ? String(Math.round(h)) : (Math.round(h * 10) / 10).toString());
const node = <K extends keyof HTMLElementTagNameMap>(doc: Document, tag: K, cls = "", text = "") => {
  const n = doc.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
};

export function hideLaunch(appid = 0) {
  if (!el || (appid && appid !== shownFor)) return;
  const gone = el;
  el = null;
  shownFor = 0;
  running = 0;
  clearTimeout(killer);
  clearTimeout(ender);
  gone.classList.remove("on");
  removeTimer = window.setTimeout(() => gone.remove(), 400);
}

export function showLaunch(appid: number, why = "") {
  const s = settings();
  note(`${why || "launch"} app ${appid}${s.launchInfo ? "" : " (off)"}`);
  if (!s.launchInfo || isUnloaded() || !appid) return;
  if (el && shownFor === appid) return;
  if (el) {
    el.remove();
    el = null;
  }
  clearTimeout(removeTimer);
  const doc = document;
  const o = overview(appid);
  const name = String(o?.display_name ?? "");
  const steam = appid < 2_000_000_000;

  const root = node(doc, "div");
  root.id = ID;
  const style = node(doc, "style");
  style.textContent = CSS;
  const shade = node(doc, "div", "vzl-shade");
  const info = node(doc, "div", "vzl-info");
  const prog = node(doc, "div", "vzl-prog");
  info.append(prog);
  const spin = node(doc, "div", "vzl-spin");
  spin.append(node(doc, "div", "vzl-ring"), node(doc, "div", "vzl-text", t.launching));
  root.append(style, shade, info, spin);
  doc.body.appendChild(root);
  el = root;
  shownFor = appid;
  shownAt = Date.now();
  // One frame later, so the fade starts from nothing.
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("on")));
  killer = window.setTimeout(() => hideLaunch(appid), TIMEOUT);

  // How long it takes, and how far along you are: the same times the game page shows.
  const played = (Number(safe(() => overview(appid)?.minutes_playtime_forever, 0)) || 0) / 60;
  if (s.progressShow && steam && name) {
    getHltbStats(appid, name, true)
      .then((st) => {
        if (!st || el !== root) return;
        const all = [
          { on: s.hltbMain, h: parseFloat(st.mainStat), label: t.hltbMain },
          { on: s.hltbMainPlus, h: parseFloat(st.mainPlusStat), label: t.hltbMainPlus },
          { on: s.hltbComplete, h: parseFloat(st.completeStat), label: t.hltbComplete },
          { on: s.hltbAllStyles, h: parseFloat(st.allStylesStat), label: t.hltbAllStyles },
        ].filter((m) => m.on && m.h > 0);
        const end = Math.max(0, ...all.map((m) => m.h));
        if (end > 0 || played > 0) {
          if (end > 0) {
            const track = node(doc, "div", "vzl-track");
            const bar = node(doc, "div", "vzl-bar");
            const fill = node(doc, "i");
            fill.style.width = `${Math.min(100, (played / end) * 100)}%`;
            bar.appendChild(fill);
            track.appendChild(bar);
            for (const m of all) {
              const d = node(doc, "span", "vzl-dot");
              d.style.left = `${(m.h / end) * 100}%`;
              track.appendChild(d);
            }
            prog.appendChild(track);
          }
          prog.appendChild(
            node(doc, "div", "vzl-text", played > 0 ? (end > 0 ? t.progressOf(hours(played), hours(end)) : t.progressPlayed(hours(played))) : t.progressNone),
          );
          requestAnimationFrame(() => prog.classList.add("in"));
        }
      })
      .catch(() => {});
  }
}

// Registers for the moment a launch starts (earliest, so the page is up as Steam's own appears), for the
// game's process starting and ending, and for Steam's own launching page appearing in the document (which
// catches a launch the two events do not announce). Returns what undoes it.
export function watchLaunch(): () => void {
  const regs: any[] = [];
  let lastStart = 0;
  let viaPage = false;
  const idOf = (gameId: string): number => {
    const n = Number(gameId);
    if (!Number.isFinite(n)) return 0;
    // A shortcut's id is 64-bit; its app id is the top half.
    return n > 0xffffffff ? Number(BigInt(gameId) >> 32n) : n;
  };
  const reg = (i: number, fn: () => any) => {
    try {
      const r = fn();
      debug.reg[i] = !!r;
      regs.push(r);
    } catch (e) {
      debug.error = String(e);
    }
  };
  reg(0, () =>
    SteamClient.Apps.RegisterForGameActionStart((_: number, gameId: string, action: string) => {
      note(`action ${action}`);
      if (action === "LaunchApp") {
        lastStart = idOf(String(gameId));
        showLaunch(lastStart, "start");
      }
    }),
  );
  reg(1, () =>
    SteamClient.GameSessions.RegisterForAppLifetimeNotifications((n: any) => {
      if (!n?.unAppID) return;
      if (n.bRunning) {
        running = n.unAppID;
        showLaunch(n.unAppID, "process");
        // Its window is about to take the screen; if blur is never seen, this still ends the page.
        clearTimeout(ender);
        ender = window.setTimeout(() => hideLaunch(n.unAppID), 20_000);
      } else if (Date.now() - shownAt > MIN_SHOWN) hideLaunch(n.unAppID);
    }),
  );
  // Steam's own launching page: its class names start with "applaunching" where they are readable.
  const page = () => !!document.querySelector('[class*="applaunching"]');
  let queued = false;
  const look = () => {
    queued = false;
    if (isUnloaded()) return;
    if (page()) {
      if (!el) {
        const id = Number(safe(() => Router.MainRunningApp?.appid, 0)) || lastStart || running;
        if (id) {
          viaPage = true;
          showLaunch(id, "page");
        }
      }
    } else if (el && viaPage && Date.now() - shownAt > MIN_SHOWN) hideLaunch();
  };
  const observer = new MutationObserver(() => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(look);
    }
  });
  try {
    observer.observe(document.body, { childList: true, subtree: true });
    debug.reg[2] = true;
  } catch (e) {
    debug.error = String(e);
  }
  // The game's window takes the screen: Steam's window goes to the back. Fade out then, but not in the
  // first moments, when a menu opened over the launch would also take focus.
  const out = () => {
    if (el && running && Date.now() - shownAt > MIN_SHOWN) hideLaunch();
  };
  window.addEventListener("blur", out);
  const vis = () => document.hidden && out();
  document.addEventListener("visibilitychange", vis);
  return () => {
    for (const r of regs) safe(() => r?.unregister(), undefined);
    observer.disconnect();
    window.removeEventListener("blur", out);
    document.removeEventListener("visibilitychange", vis);
    hideLaunch();
    clearTimeout(removeTimer);
    clearTimeout(ender);
    document.getElementById(ID)?.remove();
  };
}
