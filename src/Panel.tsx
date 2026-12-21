import { lang, num, t } from "./i18n";
import { GemShape } from "./gem";
import { followMouse } from "./focus";
import { Focusable, Navigation, appDetailsClasses } from "@decky/ui";
import { accentStyle, useAccent } from "./accent";
import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Achievement,
  AchievementSummary,
  cachedAchievements,
  getFacts,
  medal,
  loadAchievements,
} from "./data";
import { GameBox } from "./GameBox";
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
        <g className="vz-ring-gem" transform="translate(10.2 10.2) scale(1.4)">
          <GemShape />
        </g>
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

// The panel fills the first screen exactly, whatever rows Steam adds above (family library, cloud…):
// the page is that one screen, with nothing below it to scroll to.
// Returns whether the description doesn't fit (so it can be opened to read it whole).
// `reserve`: room kept at the bottom of the screen for something under the columns.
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

export function fitPanel(el: HTMLElement, open: boolean, reserve = 0): boolean {
  const page = pageOf(el);
  if (!page) return open;
  hidePreferredCopy(page);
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
  if (list) {
    list.style.removeProperty("display");
    const items = Array.from(list.querySelectorAll<HTMLElement>(".vz-next-item"));
    for (const item of items) item.style.removeProperty("display");
    const limit = el.getBoundingClientRect().top + height - reserve;
    let shown = items.length;
    for (const item of items) {
      if (item.getBoundingClientRect().bottom > limit) {
        item.style.display = "none";
        shown--;
      }
    }
    if (items.length && !shown) list.style.display = "none";
  }
  // As many description lines as the screen has room for (1 to 6), never a half-cut line.
  const desc = el.querySelector(".vz-desc") as HTMLElement | null;
  if (!desc) return false;
  // Opened to be read whole: no limit, and it stays openable so it can be folded again.
  if (open) {
    desc.style.removeProperty("-webkit-line-clamp");
    return true;
  }
  {
    const line = parseFloat(getComputedStyle(desc).lineHeight) || 20;
    const lines = Math.min(
      6,
      Math.max(1, Math.floor((height - reserve - desc.offsetTop - 12) / line)),
    );
    desc.style.setProperty("-webkit-line-clamp", String(lines));
  }
  return desc.scrollHeight - desc.clientHeight > 2;
}

// The page and the panel's parent get marker attributes, so the page CSS needs no :has() lookups.
// Attributes, not classes: Steam rewrites those elements' class lists as focus moves.
export function markPage(el: HTMLElement, on: boolean) {
  const page = pageOf(el);
  page?.toggleAttribute("data-vz-page", on);
  el.parentElement?.toggleAttribute("data-vz-host", on);
}

export const Panel = memo(function Panel({ appid }: { appid: number }) {
  const [ach, setAch] = useState<AchievementSummary | null | undefined>(
    cachedAchievements(appid),
  );
  const [achFailed, setAchFailed] = useState(false);
  const facts = getFacts(appid);
  const root = useRef<HTMLDivElement>(null);
  const accent = useAccent(appid);
  // The description shows as many lines as fit. When some are left out it can be opened in place
  // to read it whole, and folded again.
  const [, setClipped] = useState(false);
  const [open] = useState(false);
  const openRef = useRef(open);
  openRef.current = open;
  const fit = (el: HTMLElement) => setClipped(fitPanel(el, openRef.current));

  // Re-fit when what we show changes (achievements and ProtonDB arrive later) and when the page resizes.
  useLayoutEffect(() => {
    if (!root.current) return;
    markPage(root.current, true);
    fit(root.current);
  }, [ach, achFailed, open]);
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
  // Opened, the panel grows past the first screen: scroll just enough to show all of it above
  // Steam's button hints, and go back to where the page was when it is folded again.
  const scrolledFrom = useRef<number | null>(null);
  useEffect(() => {
    const el = root.current;
    const page = el && pageOf(el);
    if (!el || !page) return;
    if (open) {
      const over =
        el.getBoundingClientRect().bottom - (page.getBoundingClientRect().bottom - footerReserve);
      if (over > 0) {
        scrolledFrom.current = page.scrollTop;
        page.scrollBy({ top: over, behavior: "smooth" });
      }
    } else if (scrolledFrom.current !== null) {
      page.scrollTo({ top: scrolledFrom.current, behavior: "smooth" });
      scrolledFrom.current = null;
    }
  }, [open]);
  useLayoutEffect(() => {
    const el = root.current;
    const page = el && pageOf(el);
    if (!el || !page) return; // the effect above has already marked the page
    const ro = new ResizeObserver(() => fit(el));
    ro.observe(page);
    const box = el.querySelector(".vz-box");
    if (box) ro.observe(box);
    if (el.parentElement?.firstElementChild)
      ro.observe(el.parentElement.firstElementChild);
    return () => {
      ro.disconnect();
      markPage(el, false);
    };
  }, []);


  // A failed refresh keeps what is already on screen.
  useEffect(() => {
    let alive = true;
    loadAchievements(appid).then((a) => {
      if (!alive) return;
      if (a !== undefined) setAch(a);
      setAchFailed(a === undefined && cachedAchievements(appid) === undefined);
    });
    return () => {
      alive = false;
    };
  }, [appid]);

  if (!facts) return null;
  const share = ach && ach.total ? (ach.achieved / ach.total) * 100 : 0;

  // What to go for next: the ones that say what to do. Hidden ones tell the player nothing, so
  // when they are all that is left a line says so instead of a row of blank tiles.
  const next = ach ? ach.next.filter((a) => !a.hidden) : [];
  const left = ach ? ach.total - ach.achieved : 0;
  // Two columns: the player's achievements on the left, the game on the right. A game without
  // achievements gives the whole width to the game.
  return (
    <div className={`vz-root${open ? " vz-reading" : ""}${accent ? " vz-tinted" : ""}`} ref={root} style={accentStyle(accent)}>
      <style>{pageCss()}</style>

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
            {next.length > 0 && <AchList caption={t.upNext} items={next.slice(0, 1)} />}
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
    </div>
  );
});

// A captioned list of achievements: the badge (in color when earned), the name and the share of players.
function AchList({ caption, items }: { caption: string; items: Achievement[] }) {
  return (
    <ul className="vz-next">
      <li className="vz-next-cap">
        <span>{caption}</span>
        <span>{t.players}</span>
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
