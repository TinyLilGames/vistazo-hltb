import { lang, num, t } from "./i18n";
import { followMouse } from "./focus";
import { Focusable, Navigation, appDetailsClasses } from "@decky/ui";
import { accentStyle, useAccent } from "./accent";
import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Achievement,
  AchievementSummary,
  achievementSets,
  cachedAchievements,
  getFacts,
  medal,
  loadAchievements,
} from "./data";
import { AddonAction, allAddons, useAddons } from "./addons";
import { GameBox } from "./GameBox";
import { NewsBar } from "./NewsBar";
import { useSettings } from "./settings";
import { pageCss } from "./styles";

const footerReserve = 44; // Steam's button-hint bar overlays the bottom of the page.
const ad = appDetailsClasses as Record<string, string>;

function pct(n: number): string {
  const v = num(n, n > 0 && n < 10 ? 1 : 0);
  return lang === "es" ? `${v}\u00a0%` : `${v}%`; // Spanish spaces the sign, never splitting the line
}

// Progress ring: 54px, 5px stroke. The share sits in the middle; the count goes beside it.
// All achievements: the ring closes in platinum around a cut gem, the one thing on the page that
// only a finished game gets.
export function Ring({ share }: { share: number }) {
  const r = 24;
  const c = 2 * Math.PI * r;
  const done = share >= 100;
  return (
    <svg className="vz-ring" viewBox="0 0 54 54" aria-hidden="true">
      <circle cx="27" cy="27" r={r} className="vz-ring-track" />
      {share > 0 && (
        <circle
          cx="27"
          cy="27"
          r={r}
          className="vz-ring-fill"
          strokeDasharray={`${(c * Math.min(100, share)) / 100} ${c}`}
          transform="rotate(-90 27 27)"
        />
      )}
      {done ? (
        <>
          <defs>
            {/* Silver, whatever the page's colour: light at the top left, a darker edge, and a white glint now and then. */}
            <linearGradient id="vz-gem-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.4" stopColor="#d3dbe6" />
              <stop offset="0.62" stopColor="#f6f9fc" />
              <stop offset="1" stopColor="#8e9bad" />
            </linearGradient>
            <linearGradient id="vz-gem-edge" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#a7b3c3" />
            </linearGradient>
            <clipPath id="vz-gem-clip">
              <path d="M7 4h10l4 5-9 11L3 9z" />
            </clipPath>
          </defs>
          <g className="vz-ring-gem" transform="translate(10.2 10.2) scale(1.4)">
            <path d="M7 4h10l4 5-9 11L3 9z" fill="url(#vz-gem-fill)" stroke="url(#vz-gem-edge)" strokeWidth="1" strokeLinejoin="round" />
            <path d="M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="0.55" strokeLinejoin="round" />
            <g clipPath="url(#vz-gem-clip)">
              <rect className="vz-gem-glint" x="-8" y="0" width="5" height="24" fill="#fff" />
            </g>
          </g>
        </>
      ) : (
        <text
          x="27"
          y="27"
          className="vz-ring-text"
          dominantBaseline="central"
          textAnchor="middle"
        >
          {pct(Math.floor(share))}
        </text>
      )}
    </svg>
  );
}

export const pageOf = (el: HTMLElement) =>
  el.closest(`.${ad.ScrollContainer}`) as HTMLElement | null;

// The page next to an element that may sit beside it, not inside it (a non-Steam game's page, where
// our pieces are added to the page's own parent): the page around it, else the first one in the nearest
// parent that has one.
export function pageNear(el: HTMLElement): HTMLElement | null {
  const around = pageOf(el);
  if (around) return around;
  for (let p = el.parentElement; p; p = p.parentElement) {
    const inside = p.querySelector<HTMLElement>(`.${ad.ScrollContainer}`);
    if (inside) return inside;
  }
  return null;
}

// The panel fills the first screen exactly, whatever rows Steam adds above (family library, cloud…):
// the page is that one screen, with nothing below it to scroll to.
// The game page can carry a "From your Steam library" line, and with family sharing a "preferred copy" option. It takes a row of room the achievements need,
// so it is hidden: found by its words (Steam's class for it is not known), and only a short element that holds
// them is hidden, never a big container.
const PREFERRED_COPY = /preferred copy|copia preferida|from your (steam|family) library|(de|desde) tu biblioteca|biblioteca familiar|family library/i;
function hidePreferredCopy(page: HTMLElement) {
  for (const node of Array.from(page.querySelectorAll<HTMLElement>("div, span, a, button"))) {
    if (node.children.length || !PREFERRED_COPY.test(node.textContent ?? "")) continue;
    let target: HTMLElement = node;
    // Up to the row or button it belongs to: the parents that hold nothing but those words.
    const words = (node.textContent ?? "").trim();
    while (target.parentElement && target.parentElement !== page && (target.parentElement.textContent ?? "").trim() === words)
      target = target.parentElement;
    target.style.setProperty("display", "none", "important");
  }
}

export function fitPanel(el: HTMLElement) {
  const page = pageOf(el);
  if (!page || !el.getClientRects().length) return; // hidden while Steam's tabs show: its size is kept
  hidePreferredCopy(page);
  page.style.setProperty("--vz-page-h", `${page.clientHeight}px`);
  page.scrollTop = 0;
  const top =
    el.getBoundingClientRect().top -
    page.getBoundingClientRect().top +
    page.scrollTop;
  // The page can be a little taller than the window (it was 10 px with the family library notice):
  // what counts is the part of the window above Steam's button hints.
  const view = el.ownerDocument.defaultView?.innerHeight ?? page.clientHeight;
  const height = Math.max(
    0,
    Math.min(page.clientHeight - top, view - el.getBoundingClientRect().top) - footerReserve,
  );
  el.style.minHeight = `${height}px`;
  // The "up next" achievements that would run past the screen step aside (a row Steam adds above,
  // such as the family library notice, takes the room of one); the list goes when none fits.
  const list = el.querySelector(".vz-next") as HTMLElement | null;
  if (!list) return;
  list.style.removeProperty("display");
  const items = Array.from(list.querySelectorAll<HTMLElement>(".vz-next-item"));
  for (const item of items) item.style.removeProperty("display");
  // The news bar sits at the bottom: the list stops above it.
  const bar = el.querySelector<HTMLElement>(".vz-news");
  const limit = el.getBoundingClientRect().top + height - (bar ? bar.offsetHeight + 10 : 0);
  let shown = items.length;
  for (const item of items) {
    if (item.getBoundingClientRect().bottom > limit) {
      item.style.display = "none";
      shown--;
    }
  }
  if (items.length && !shown) list.style.display = "none";
}

// The page and the panel's parent get marker attributes, so the page CSS needs no :has() lookups.
// Attributes, not classes: Steam rewrites those elements' class lists as focus moves.
export function markPage(el: HTMLElement, on: boolean) {
  const page = pageOf(el);
  page?.toggleAttribute("data-vz-page", on);
  el.parentElement?.toggleAttribute("data-vz-host", on);
}

// What add-ons offer to do with this game ("play on …"): quiet buttons beside Steam's play button.
export function useActions(appid: number, also = ""): AddonAction[] {
  const [actions, setActions] = useState<AddonAction[]>([]);
  const round = useAddons();
  useEffect(() => {
    let alive = true;
    Promise.all(
      allAddons().map((a) =>
        Promise.resolve()
          .then(() => a.actions?.(appid) ?? [])
          .catch(() => [] as AddonAction[]),
      ),
    ).then((lists) => {
      const all = lists.flat().filter((x) => x && typeof x.label === "string" && typeof x.run === "function");
      if (alive) setActions(all.slice(0, 3));
    });
    return () => {
      alive = false;
    };
  }, [appid, round, also]);
  return actions;
}

export const ACTIONS_CSS = `
.vz-acts { display: flex; gap: 12px; margin: 0 0 16px; }
/* In Steam's play row, right after the play button: as tall as it, and as quiet as the row's own
   small buttons. The row's play times give way when there is more than one. */
.vz-acts.vz-acts-row { flex: none; gap: 8px; margin: 0; }
.vz-acts-row .vz-act {
  box-sizing: border-box; height: 48px; padding: 0 16px; line-height: 48px; max-width: 220px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
/* One that brings its own mark is a square, like the row's controller and settings buttons. */
.vz-acts-row .vz-act.vz-act-icon { width: 48px; padding: 0; display: flex; align-items: center; justify-content: center; }
.vz-act-icon svg { width: 26px; height: 26px; display: block; }
.vz-acts-row.vz-acts-2 .vz-act { max-width: 150px; padding: 0 14px; }
.vz-acts-row.vz-acts-3 .vz-act { max-width: 136px; padding: 0 12px; font-size: 14px; }
.vz-acts-row.vz-acts-2.vz-acts-wide + div .tool-tip-source { display: none; }
.vz-acts-row.vz-acts-3.vz-acts-wide + div { visibility: hidden; }
/* At the foot of the first screen, for what is seldom done (uninstalling). */
.vz-acts.vz-acts-end { margin: auto 0 0; padding-top: 12px; justify-content: flex-end; }
.vz-acts-end .vz-act { padding: 7px 14px; font-size: 14px; font-weight: 500; background: transparent; color: rgba(255, 255, 255, 0.6); }
.vz-acts-end .vz-act.gpfocus { color: #f4f4f4; }
.vz-act {
  padding: 10px 18px; border-radius: 12px; background: rgba(255, 255, 255, 0.08); color: #f4f4f4;
  font-size: 15px; font-weight: 600; outline: 1.5px solid transparent; outline-offset: 2px;
}
.vz-act.gpfocus { outline: 1.5px solid var(--obs-ring, var(--vz-accent, var(--obs-accent, #B8F35A))); outline-offset: 2px; }
`;

// The mark an action brings, when it is one plain path and a plain colour; else none.
function markOf(a: AddonAction): { path: string; tone: string } | null {
  const path = a.icon?.path;
  if (typeof path !== "string" || !/^[MmLlHhVvCcSsQqTtAaZz0-9\s.,eE+-]{1,4000}$/.test(path)) return null;
  const tone = a.icon?.tone;
  return { path, tone: typeof tone === "string" && /^#[0-9a-fA-F]{6}$/.test(tone) ? tone : "currentColor" };
}

export function Actions({ actions, end, row }: { actions: AddonAction[]; end?: boolean; row?: boolean }) {
  if (!actions.length) return null;
  // In the play row a mark stands for the words; anywhere else there is room for them.
  const marks = actions.map((a) => (row ? markOf(a) : null));
  const wide = marks.filter((m) => !m).length > 1 || (marks.some((m) => !m) && actions.length > 2);
  const place = end ? " vz-acts-end" : row ? ` vz-acts-row vz-acts-${Math.min(3, actions.length)}${wide ? " vz-acts-wide" : ""}` : "";
  return (
    <Focusable className={`vz-acts${place}`} flow-children="row">
      {actions.map((a, i) => (
        <Focusable
          key={a.id}
          className={`vz-act${marks[i] ? " vz-act-icon" : ""}`}
          noFocusRing
          onActivate={() => Promise.resolve().then(() => a.run()).catch((e) => console.warn("[Vistazo] action", e))}
          onOKActionDescription={a.label}
        >
          {marks[i] ? (
            <svg viewBox="0 0 24 24" role="img" aria-label={a.label}>
              <path d={marks[i]!.path} fill={marks[i]!.tone} />
            </svg>
          ) : (
            a.label
          )}
        </Focusable>
      ))}
    </Focusable>
  );
}

// The play rows that carry the actions of their game. Should Steam's page change shape and the
// row not be found, the panel shows them above itself, as it used to.
const rows = new Map<number, number>();
const rowWatchers = new Set<() => void>();
function useRowTaken(appid: number): boolean {
  const [, turn] = useState(0);
  useEffect(() => {
    const fn = () => turn((n) => n + 1);
    rowWatchers.add(fn);
    return () => {
      rowWatchers.delete(fn);
    };
  }, []);
  return (rows.get(appid) ?? 0) > 0;
}

// The actions inside Steam's play row, between the play button and the play times: reached with
// left and right like the rest of the row.
export function RowActions({ appid }: { appid: number }) {
  const actions = useActions(appid);
  useLayoutEffect(() => {
    rows.set(appid, (rows.get(appid) ?? 0) + 1);
    rowWatchers.forEach((fn) => fn());
    return () => {
      rows.set(appid, (rows.get(appid) ?? 1) - 1);
      rowWatchers.forEach((fn) => fn());
    };
  }, [appid]);
  if (!actions.length) return null;
  return (
    <>
      <style>{ACTIONS_CSS}</style>
      <Actions actions={actions} row />
    </>
  );
}

export const Panel = memo(function Panel({ appid }: { appid: number }) {
  const inRow = useRowTaken(appid);
  const loose = useActions(appid);
  const actions = inRow ? [] : loose;
  const [ach, setAch] = useState<AchievementSummary | null | undefined>(
    cachedAchievements(appid),
  );
  const [achFailed, setAchFailed] = useState(false);
  // Steam was asked enough times how many players have each achievement: show what there is.
  const [settled, setSettled] = useState(false);
  const facts = getFacts(appid);
  const { newsShow } = useSettings();
  const root = useRef<HTMLDivElement>(null);
  const accent = useAccent(appid);
  // Re-fit when what we show changes (achievements arrive later) and when the page resizes.
  useLayoutEffect(() => {
    if (!root.current) return;
    markPage(root.current, true);
    fitPanel(root.current);
  }, [ach, achFailed, settled, actions.length]);
  // The play button sits outside the panel: the page carries the accent too, for it.
  useEffect(() => {
    const page = root.current ? pageOf(root.current) : null;
    const vars = accentStyle(accent);
    if (!page || !vars) return;
    for (const [k, v] of Object.entries(vars)) page.style.setProperty(k, v);
    page.setAttribute("data-vz-tint", "");
    return () => {
      for (const k of Object.keys(vars)) page.style.removeProperty(k);
      page.removeAttribute("data-vz-tint");
    };
  }, [accent]);
  // The mouse on a desktop: hovering the play bar or the panel selects what is under the pointer.
  useEffect(() => {
    const host = root.current?.closest<HTMLElement>("[data-vz-host]");
    return host ? followMouse(host) : undefined;
  }, []);
  useLayoutEffect(() => {
    const el = root.current;
    const page = el && pageOf(el);
    if (!el || !page) return; // the effect above has already marked the page
    const ro = new ResizeObserver(() => fitPanel(el));
    ro.observe(page);
    // Safety net: if the page ever does scroll, it goes straight back.
    const snap = () => {
      if (page.scrollTop) page.scrollTop = 0;
    };
    page.addEventListener("scroll", snap, { passive: true });
    const box = el.querySelector(".vz-box");
    if (box) ro.observe(box);
    if (el.parentElement?.firstElementChild)
      ro.observe(el.parentElement.firstElementChild);
    return () => {
      ro.disconnect();
      page.removeEventListener("scroll", snap);
      markPage(el, false);
    };
  }, []);


  // A failed refresh keeps what is already on screen.
  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // How many players have each achievement may come a moment after the achievements themselves.
    const read = (again: number) =>
      loadAchievements(appid).then((a) => {
        if (!alive) return;
        if (a !== undefined) setAch(a);
        setAchFailed(a === undefined && cachedAchievements(appid) === undefined);
        if (a === null || a?.rated) return;
        if (again > 0) timer = setTimeout(() => read(again - 1), 1500);
        else setSettled(true);
      });
    read(3);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [appid]);

  if (!facts) return null;
  const share = ach && ach.total ? (ach.achieved / ach.total) * 100 : 0;

  // What to go for next: the ones that say what to do. Hidden ones tell the player nothing, so
  // when they are all that is left a line says so instead of a row of blank tiles.
  const next = ach ? ach.next.filter((a) => !a.hidden) : [];
  const left = ach ? ach.total - ach.achieved : 0;
  // Without the players' share the order means nothing: the list waits for it a moment.
  const waiting = !ach?.rated && !settled; // the order of what is next means nothing until then
  const sets = ach ? achievementSets(appid) : null;
  // Two columns: the player's achievements on the left, the game on the right. A game without
  // achievements gives the whole width to the game.
  return (
    <div className={`vz-root${accent ? " vz-tinted" : ""}`} ref={root} style={accentStyle(accent)}>
      <style>{pageCss() + ACTIONS_CSS}</style>

      <Actions actions={actions} />

      {/* A row for the gamepad too: right from the achievements reaches the description. */}
      <Focusable className={`vz-cols${ach === null ? " vz-solo" : ""}`} flow-children="row">
        {ach ? (
          <Focusable
            className={`vz-ach vz-${medal(ach.achieved, ach.total) ?? "none"}`}
            noFocusRing
            onActivate={() =>
              Navigation.Navigate(
                `/library/app/${appid}/achievements/my/individual`,
              )
            }
            onOKActionDescription={t.seeAllAchievements}
          >
            <div className="vz-ach-head">
              <Ring share={share} />
              <div className="vz-ach-sum">
                <div className="vz-ach-count">
                  <span className="vz-ach-n">{ach.achieved}</span>
                  <span className="vz-ach-of">/{ach.total}</span>
                </div>
                <div className="vz-ach-label">
                  {ach.achieved === ach.total ? t.platinum : t.achievements}
                  {sets && ` · ${t.setsDone(sets.done, sets.total)}`}
                </div>
              </div>
            </div>
            {/* Nothing left to point at (all earned, or only hidden ones left): say so, and show
                the earned one fewest players have instead of leaving the column empty. */}
            {next.length === 0 && (
              <div className="vz-ach-note">{left > 0 ? t.hiddenLeft(left) : t.allEarned}</div>
            )}
            {/* The one earned last, then the one to go for next: a badge, the name and how many players have it. */}
            {(ach.recent ?? ach.rarest) && (
              <AchList caption={ach.recent ? t.mostRecent : t.rarest} items={[(ach.recent ?? ach.rarest)!]} />
            )}
            {!waiting && next.length > 0 && <AchList caption={t.upNext} items={next.slice(0, 1)} />}
          </Focusable>
        ) : ach === null ? null : (
          <div className="vz-ach vz-ach-quiet">
            {achFailed ? t.achievementsUnavailable : t.loadingAchievements}
          </div>
        )}

        <div className="vz-about">
          <GameBox appid={appid} name={facts.name} />
          {ach === null && <div className="vz-ach-quiet">{t.noAchievements}</div>}
        </div>
      </Focusable>

      {newsShow && <NewsBar appid={appid} />}
    </div>
  );
});

// A captioned list of achievements: the badge (in color when earned), the name and the share of players.
function AchList({ caption, items }: { caption: string; items: Achievement[] }) {
  return (
    <ul className="vz-next">
      <li className="vz-next-cap">
        <span>{caption}</span>
        {items.some((a) => a.globalPercent > 0) && <span>{t.players}</span>}
      </li>
      {items.map((a) => (
        <li className="vz-next-item" key={a.id}>
          {a.image ? (
            <img className={`vz-icon${a.achieved ? " vz-earned" : ""}`} src={a.image} alt="" />
          ) : (
            <span className="vz-icon" />
          )}
          <span className="vz-next-name">{a.name}</span>
          <span className="vz-next-sub">
            {!a.achieved && a.progress !== null && a.progress > 0
              ? t.progressSoFar(pct(a.progress * 100))
              : a.globalPercent > 0
                ? pct(a.globalPercent)
                : ""}
          </span>
        </li>
      ))}
    </ul>
  );
}
