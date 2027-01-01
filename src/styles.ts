import { safe } from "./safe";
import {
  appDetailsClasses,
  appDetailsHeaderClasses,
  findClassModule,
  playSectionClasses,
  appActionButtonClasses,
} from "@decky/ui";

// Steam's class names are hashed per build; Decky exposes the current ones by their stable names.
const ad = appDetailsClasses as Record<string, string>;
const hd = appDetailsHeaderClasses as Record<string, string>;
const ps = playSectionClasses as Record<string, string>;
const ab = appActionButtonClasses as Record<string, string>;
const c = (name: string | undefined) =>
  name ? `.${name}` : ".vz-missing-class";

let cached: string | null = null;

// Everything is scoped to a page that contains our panel, so other pages (and shortcuts handled by
// Tender) keep Steam's own look. Tokens follow the Obsidiana theme.
export function pageCss(): string {
  if (cached) return cached;
  // Panel.tsx marks the page (data-vz-page) and the panel's parent (data-vz-host): plain attributes
  // instead of :has(), which is re-checked on every change.
  const page = `${c(ad.ScrollContainer)}[data-vz-page]`;
  const art = `${page} ${c(hd.HeaderBackgroundImage)}`;
  const busyCloud = [
    ps.CloudSyncProblem,
    ps.CloudSynching,
    ps.CloudStatusSyncFail,
    ps.CloudStatusDownloading,
    ps.CloudStatusUploading,
  ]
    .filter(Boolean)
    .map((n) => `.${n}`)
    .join(", ");

  // Steam's glass backdrop behind the page body: see-through here, but taller than the screen.
  const backdrop = safe(
    () => (findClassModule((m: any) => m.BackdropGlass && m.Backdrop) as any)?.Backdrop as string,
    "",
  );

  cached = `
/* The page is one screen: nothing below it and nothing to scroll to. Steam's backdrop would leave
   it a hundred pixels to scroll into the void. */
${page} ${c(backdrop)} {
  display: none !important;
}
/* "clip", not "hidden": hidden still lets Steam scroll the page by code when focus moves. */
${page} {
  overflow: clip !important;
}

/* Art bleeds behind the first screen: the sharp hero on top, fading to OLED black so the panel reads
   on plain black. Steam's blurred copy of the art is dropped (a full-screen filtered layer for nothing). */
${art} {
  position: absolute !important;
  inset: 0 0 auto 0;
  height: var(--vz-page-h, 100vh) !important;
  overflow: hidden;
  z-index: 0;
  /* Only a picture: a finger or the pointer goes through it to the buttons and panel. */
  pointer-events: none;
}
${page} ${c(hd.ImgBlur)} {
  display: none !important;
}
${art} ${c(hd.ImgContainer)} {
  position: relative;
  z-index: 1;
  height: auto !important;
  -webkit-mask-image: linear-gradient(to bottom, #000 50%, transparent 100%);
}
${art} ${c(hd.ImgContainer)} img {
  position: relative !important;
  width: 100%;
  height: auto !important;
}
${page} ${c(hd.ImgBlurBackdrop)},
${page} ${c(hd.TopGradient)} {
  display: none !important;
}
${art}::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 2;
  /* The first keeps Steam's clock and battery readable over bright art, as on the home; the second
     is already dark where the play bar's times sit (38 % to 45 % of the screen). */
  background:
    linear-gradient(to bottom, rgba(0, 0, 0, 0.55) 0, rgba(0, 0, 0, 0) 72px),
    linear-gradient(
      to bottom,
      rgba(0, 0, 0, 0) 0%,
      rgba(0, 0, 0, 0) 20%,
      rgba(0, 0, 0, 0.66) 38%,
      rgba(0, 0, 0, 0.8) 48%,
      rgba(0, 0, 0, 0.9) 64%,
      #000 90%
    );
}
${page} ${c(hd.BoxSizerContainer)} {
  z-index: 3;
}
${page} ${c(ad.AppDetailsOverviewPanel)} {
  position: relative;
  z-index: 1;
}

/* Play bar and body sit directly on the art. */
${page} [data-vz-host] {
  background: transparent !important;
}
${page} [data-vz-host] > :first-child {
  background: transparent !important;
  backdrop-filter: none !important;
  box-shadow: none !important;
}
${page} ${c(ps.MenuButton)},
${page} ${c(ps.ControllerConfigButton)} {
  background: rgba(255, 255, 255, 0.08) !important;
  box-shadow: none !important;
}
/* Focused, Steam turns these two white and their icon dark; the surface above stays dark, so the
   icon stays light too and the focus is the theme's ring. */
${page} ${c(ps.MenuButton)} svg,
${page} ${c(ps.MenuButton)} svg *,
${page} ${c(ps.ControllerConfigButton)} svg,
${page} ${c(ps.ControllerConfigButton)} svg * {
  color: #fff !important;
  fill: #fff !important;
}
${page} ${c(ps.MenuButton)}.gpfocus,
${page} ${c(ps.ControllerConfigButton)}.gpfocus {
  outline: 1.5px solid var(--obs-ring, var(--obs-accent, #B8F35A)) !important;
  outline-offset: 3px !important;
}

/* The play button takes the accent (only when the page has one). */
${page}[data-vz-tint] ${c(ab.PlayButton)},
${page}[data-vz-tint] ${c(ab.Green)} {
  background: var(--vz-accent) !important;
  color: var(--vz-on-accent) !important;
}
${page}[data-vz-tint] ${c(ab.PlayButton)} *,
${page}[data-vz-tint] ${c(ab.Green)} * {
  color: var(--vz-on-accent) !important;
  fill: var(--vz-on-accent) !important;
}
${page}[data-vz-tint] ${c(ab.PlayButton)}.gpfocus,
${page}[data-vz-tint] ${c(ab.Green)}.gpfocus {
  filter: brightness(1.12);
}

/* The "From your Steam / family library" line and the preferred copy option: hidden, so the achievements get the room. */
${page} ${c(ps.SharedLibrary)} {
  display: none !important;
}

/* Cloud status only when something needs attention. */
${page} ${c(ps.CloudStatusRow)}${busyCloud ? `:not(:has(${busyCloud}))` : ""} {
  display: none !important;
}

.vz-root {
  /* Follows the Obsidiana theme's colour when it is installed; lime on its own. */
  --vz-accent: var(--obs-accent, #B8F35A);
  --vz-accent-rgb: var(--obs-accent-rgb, 184, 243, 90);
  --vz-reward: var(--obs-reward, #f5cf5a); /* achievements are gold everywhere */
  --vz-text: #f4f4f4;
  --vz-muted: rgba(255, 255, 255, 0.62);
  --vz-faint: rgba(255, 255, 255, 0.14);
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 2px 24px 10px;
  color: var(--vz-text);
}

/* Two columns that fill the width: the player's achievements on the left, the game on the right.
   A game without achievements gives the whole width to the game. */
.vz-cols {
  display: grid;
  grid-template-columns: minmax(0, 9fr) minmax(0, 13fr);
  column-gap: 40px;
  align-items: start;
}
.vz-cols.vz-solo { grid-template-columns: minmax(0, 1fr); }

/* The news bar: across the bottom of the page, the latest posts from the game's developers. */
.vz-news {
  display: flex;
  align-items: stretch;
  gap: 14px;
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid var(--vz-faint);
}
.vz-news-cap {
  align-self: center;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--vz-muted);
}
.vz-news-item {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 6px 10px;
  border-radius: 8px;
  outline: none;
}
.vz-news-date { font-size: 12px; color: var(--vz-muted); }
.vz-news-title {
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.vz-news-item.gpfocus { background: #fff; color: #000; }
.vz-news-item.gpfocus .vz-news-date { color: rgba(0, 0, 0, 0.6); }

/* Achievements: ring and count, then what to go for next underneath. No box: at rest the ring is
   gold (the achievements color) and the count white; with the focus they light up in the accent,
   the same signal as the home's covers. */
.vz-ach {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  padding: 6px 0;
  outline: none;
}
.vz-ach-head {
  display: flex;
  align-items: center;
  gap: 14px;
}
.vz-ach-note {
  font-size: 15px;
  line-height: 1.4;
  color: var(--vz-muted);
}
/* The ring takes the medal the game has reached: bronze up to a third, silver up to two thirds,
   gold beyond, platinum with every achievement (and the gem by the label). */
.vz-ach.vz-bronze { --vz-reward: #e39463; }
.vz-ach.vz-silver { --vz-reward: #b9c7d8; }
.vz-ach.vz-platinum { --vz-reward: #c4ecff; }
.vz-ach.vz-platinum .vz-ach-label { color: var(--vz-reward); font-weight: 600; }
/* The gem stays silver on any page colour; a pale band crosses it every few seconds. */
.vz-gem-glint {
  opacity: 0.55;
  transform: translateX(-12px) skewX(-20deg);
  animation: vz-glint 5s ease-in-out infinite;
}
@keyframes vz-glint {
  0%, 62% { transform: translateX(-12px) skewX(-20deg); }
  100% { transform: translateX(34px) skewX(-20deg); }
}
@media (prefers-reduced-motion: reduce) { .vz-gem-glint { animation: none; opacity: 0; } }
.vz-ach.vz-platinum .vz-ring-track { stroke: rgba(196, 236, 255, 0.16); }
/* With an accent the ring and gem wear it at rest too, whatever the medal. */
.vz-tinted .vz-ach.vz-ach { --vz-reward: var(--vz-accent); }
.vz-ach.gpfocus .vz-ring-fill { stroke: #fff; }
.vz-ach-quiet {
  color: var(--vz-muted);
  font-size: 16px;
}
.vz-ring {
  width: 62px;
  height: 62px;
  flex: none;
}
.vz-ring-track {
  fill: none;
  stroke: var(--vz-faint);
  stroke-width: 5;
}
.vz-ring-fill {
  fill: none;
  stroke: var(--vz-reward);
  stroke-width: 5;
  stroke-linecap: round;
}
.vz-ring-text {
  fill: var(--vz-text);
  font-size: 13px;
  font-weight: 700;
}
.vz-ach-sum {
  flex: none;
  min-width: 74px;
}
.vz-ach-count {
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
.vz-ach-n {
  font-size: 28px;
  font-weight: 800;
  color: var(--vz-text);
}
.vz-ach-of {
  font-size: 17px;
  font-weight: 600;
  color: var(--vz-muted);
}
.vz-ach-label {
  margin-top: 3px;
  font-size: 14px;
  color: var(--vz-muted);
}
/* Up next: a short list with the whole name, and how many players have each one. */
.vz-next {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.vz-next-cap {
  display: flex;
  justify-content: space-between;
}
.vz-next-cap {
  font-size: 13px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.5);
}
.vz-next-item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.vz-icon {
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: 6px;
  background: #000;
  filter: saturate(0.4);
}
.vz-icon.vz-earned { filter: none; } /* an earned one keeps its color */
.vz-next-name {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 15px;
  font-weight: 600;
}
.vz-next-sub {
  flex: none;
  margin-left: auto;
  padding-left: 8px;
  font-size: 13px;
  color: var(--vz-muted);
  font-variant-numeric: tabular-nums;
}

/* The game's side of the page: the box of how long to beat, players and progress. */
.vz-about {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  padding-top: 6px;
}
/* The box: how long to beat, then the player count. */
.vz-box { position: relative; height: 170px; width: 100%; }
.vz-hltb { display: flex; flex-direction: column; gap: 6px; width: max-content; text-shadow: var(--hltb-text-shadow, none); }
.vz-hltb-row { display: flex; justify-content: space-evenly; gap: 14px; list-style: none; margin: 0; padding: 0; }
.vz-hltb-row li { text-align: center; }
.vz-hltb p { margin: 0; }
.vz-hltb-time {
  font-size: calc(16px * var(--hltb-text-scale, 1));
  font-weight: bold;
  color: var(--vz-text);
  font-variant-numeric: tabular-nums;
}
.vz-hltb-label {
  font-size: calc(10px * var(--hltb-text-scale, 1));
  text-transform: uppercase;
  color: var(--vz-muted);
}
.vz-hltb-details {
  align-self: center;
  font-size: 12px;
  padding: 6px 14px;
  border-radius: 2px;
  color: #fff;
  background: #3d4450;
}
.vz-hltb-details.gpfocus { color: #000; background: #fff; }
.vz-players { display: block; width: max-content; }
.vz-progress { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 260px; }
.vz-progress-track { position: relative; width: 100%; height: 12px; display: flex; align-items: center; }
.vz-progress-bar { width: 100%; height: 6px; border-radius: 3px; background: rgba(255, 255, 255, 0.18); overflow: hidden; }
.vz-progress-bar > div { height: 100%; border-radius: 3px; background: var(--vz-accent); }
.vz-progress-dot { position: absolute; top: 50%; width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.5); }
.vz-progress-dot.vz-hit { display: flex; align-items: center; justify-content: center; width: 14px; height: 14px; margin: -7px 0 0 -7px; }
.vz-progress-dot svg { width: 10px; height: 10px; }
.vz-players-badge.gpfocus { outline: 2px solid var(--obs-ring, #b8f35a); outline-offset: 2px; }
`;
  return cached;
}
