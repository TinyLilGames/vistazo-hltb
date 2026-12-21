import { getHltbStats } from "./hltb";
import { t } from "./i18n";
import { isUnloaded } from "./lifecycle";
import { safe } from "./safe";
import { settings } from "./settings";

// The game launch screen. While a game loads, Steam shows its own page with the controller layout. When
// this is on, a full-screen page of Vistazo's covers it: the game's hero art with darkened edges, the
// name, how long it takes to beat and how far along you are at the bottom left, and a spinner at the
// bottom right. It fades in quickly, and out when the game's window takes over or the launch ends. When
// it is off, or anything goes wrong, Steam's own page is all there is.
declare const appStore: any;
declare const SteamClient: any;

const ID = "vz-launch";
const TIMEOUT = 90_000; // a launch that never ends must not leave the page up
const MIN_SHOWN = 2500; // opening a menu in the first moments should not drop the page

const CSS = `
#${ID} { position: fixed; inset: 0; z-index: 2147483000; background: #000; color: #fff; overflow: hidden;
  pointer-events: none; opacity: 0; transition: opacity 320ms ease-out; font-family: inherit; }
#${ID}.on { opacity: 1; }
#${ID} .vzl-art { position: absolute; inset: 0; background-size: cover; background-position: 50% 20%; opacity: 0;
  transition: opacity 600ms ease-out; transform: scale(1.06); }
#${ID}.on .vzl-art { opacity: 1; }
#${ID}.mo.on .vzl-art { animation: vzl-zoom 14s ease-out forwards; }
@keyframes vzl-zoom { from { transform: scale(1.06); } to { transform: scale(1); } }
#${ID} .vzl-shade { position: absolute; inset: 0;
  background:
    radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 38%, rgba(0,0,0,0.78) 100%),
    linear-gradient(to top, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.7) 22%, rgba(0,0,0,0) 55%); }
#${ID} .vzl-info { position: absolute; left: 48px; bottom: 44px; width: min(46vw, 460px); display: flex; flex-direction: column; gap: 10px;
  opacity: 0; transform: translateY(14px); transition: opacity 500ms ease-out 120ms, transform 500ms ease-out 120ms; }
#${ID}.on .vzl-info { opacity: 1; transform: none; }
#${ID} .vzl-logo { max-width: 100%; max-height: 110px; object-fit: contain; object-position: left bottom; align-self: flex-start;
  filter: drop-shadow(0 2px 8px rgba(0,0,0,0.7)); }
#${ID} .vzl-title { font-size: 30px; font-weight: 700; line-height: 1.1; text-shadow: 0 2px 8px rgba(0,0,0,0.7); }
#${ID} .vzl-times { display: flex; gap: 22px; opacity: 0; transition: opacity 400ms ease-out; }
#${ID} .vzl-times.in, #${ID} .vzl-prog.in { opacity: 1; }
#${ID} .vzl-time { display: flex; flex-direction: column; gap: 2px; }
#${ID} .vzl-time b { font-size: 22px; }
#${ID} .vzl-time span, #${ID} .vzl-text { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: rgba(255,255,255,0.7); }
#${ID} .vzl-prog { display: flex; flex-direction: column; gap: 6px; opacity: 0; transition: opacity 400ms ease-out; }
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

const overview = (appid: number): any => safe(() => appStore.GetAppOverviewByAppID(appid), null);
const cdn = (appid: number, file: string) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${appid}/${file}`;

// The first address in the list that loads becomes the image.
function firstImage(urls: string[], done: (url: string | null) => void) {
  const next = (i: number) => {
    if (i >= urls.length) return done(null);
    const img = new Image();
    img.onload = () => done(urls[i]);
    img.onerror = () => next(i + 1);
    img.src = urls[i];
  };
  next(0);
}

const custom = (kind: string, o: any): string[] => safe(() => appStore[kind](o), []);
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
  clearTimeout(killer);
  gone.classList.remove("on");
  removeTimer = window.setTimeout(() => gone.remove(), 400);
}

export function showLaunch(appid: number) {
  const s = settings();
  if (!s.launchScreen || isUnloaded() || !appid) return;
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
  if (s.motion) root.classList.add("mo");
  const style = node(doc, "style");
  style.textContent = CSS;
  const art = node(doc, "div", "vzl-art");
  const shade = node(doc, "div", "vzl-shade");
  const info = node(doc, "div", "vzl-info");
  const title = node(doc, "div", "vzl-title", name);
  const times = node(doc, "div", "vzl-times");
  const prog = node(doc, "div", "vzl-prog");
  info.append(title, times, prog);
  const spin = node(doc, "div", "vzl-spin");
  spin.append(node(doc, "div", "vzl-ring"), node(doc, "div", "vzl-text", t.launching));
  root.append(style, art, shade, info, spin);
  doc.body.appendChild(root);
  el = root;
  shownFor = appid;
  shownAt = Date.now();
  // One frame later, so the fade starts from nothing.
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("on")));
  killer = window.setTimeout(() => hideLaunch(appid), TIMEOUT);

  // The hero first, then (if it has one) the logo in place of the written name.
  const heroList = [
    ...custom("GetCustomHeroImageURLs", o),
    ...(steam ? [`/assets/${appid}/library_hero.jpg`, `/assets/${appid}_library_hero.jpg`, cdn(appid, "library_hero.jpg")] : []),
  ];
  firstImage(heroList, (u) => {
    if (u && el === root) art.style.backgroundImage = `url("${u}")`;
  });
  const logoList = [
    ...custom("GetCustomLogoImageURLs", o),
    ...(steam ? [`/assets/${appid}/logo.png`, `/assets/${appid}_logo.png`, cdn(appid, "logo.png")] : []),
  ];
  firstImage(logoList, (u) => {
    if (!u || el !== root) return;
    const img = node(doc, "img", "vzl-logo");
    img.src = u;
    title.replaceWith(img);
  });

  // How long it takes, and how far along you are: the same times the game page shows.
  const played = (Number(safe(() => overview(appid)?.minutes_playtime_forever, 0)) || 0) / 60;
  const wantTimes = s.hltbShow || s.progressShow;
  if (wantTimes && steam && name) {
    getHltbStats(appid, name, true)
      .then((st) => {
        if (!st || el !== root) return;
        const all = [
          { on: s.hltbMain, h: parseFloat(st.mainStat), label: t.hltbMain },
          { on: s.hltbMainPlus, h: parseFloat(st.mainPlusStat), label: t.hltbMainPlus },
          { on: s.hltbComplete, h: parseFloat(st.completeStat), label: t.hltbComplete },
          { on: s.hltbAllStyles, h: parseFloat(st.allStylesStat), label: t.hltbAllStyles },
        ].filter((m) => m.on && m.h > 0);
        if (s.hltbShow)
          for (const m of all) {
            const c = node(doc, "div", "vzl-time");
            c.append(node(doc, "b", "", `${hours(m.h)} h`), node(doc, "span", "", m.label));
            times.appendChild(c);
          }
        if (s.hltbShow && all.length) requestAnimationFrame(() => times.classList.add("in"));
        const end = Math.max(0, ...all.map((m) => m.h));
        if (s.progressShow && (end > 0 || played > 0)) {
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

// Registers for the moment a launch starts (earliest, so the page is up as Steam's own appears) and for
// the game's process starting and ending. Returns what undoes it.
export function watchLaunch(): () => void {
  const regs: any[] = [];
  const idOf = (gameId: string): number => {
    const n = Number(gameId);
    if (!Number.isFinite(n)) return 0;
    // A shortcut's id is 64-bit; its app id is the top half.
    return n > 0xffffffff ? Number(BigInt(gameId) >> 32n) : n;
  };
  regs.push(
    safe(
      () =>
        SteamClient.Apps.RegisterForGameActionStart((_: number, gameId: string, action: string) => {
          if (action === "LaunchApp") showLaunch(idOf(String(gameId)));
        }),
      null as any,
    ),
  );
  regs.push(
    safe(
      () =>
        SteamClient.GameSessions.RegisterForAppLifetimeNotifications((n: any) => {
          if (!n?.unAppID) return;
          if (n.bRunning) showLaunch(n.unAppID);
          else hideLaunch(n.unAppID);
        }),
      null as any,
    ),
  );
  // The game's window takes the screen: Steam's window goes to the back. Fade out then, but not in the
  // first moments, when a menu opened over the launch would also take focus.
  const out = () => {
    if (el && Date.now() - shownAt > MIN_SHOWN) hideLaunch();
  };
  window.addEventListener("blur", out);
  document.addEventListener("visibilitychange", () => document.hidden && out());
  return () => {
    for (const r of regs) safe(() => r?.unregister(), undefined);
    window.removeEventListener("blur", out);
    hideLaunch();
    clearTimeout(removeTimer);
    document.getElementById(ID)?.remove();
  };
}
