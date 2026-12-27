import { playSectionClasses } from "@decky/ui";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { t } from "./i18n";

// A quiet reminder under the play bar's last button (settings): R1 goes to Steam's own tabs (the
// activity feed, guides, screenshots), L1 comes back. Plain text, nothing in it takes focus, and a finger
// or the pointer goes through it. It is placed by where that button is, inside the page itself
// (so it fades and moves with the page), and shows only once the buttons have stopped moving.
const ps = playSectionClasses as Record<string, string>;
const sel = (name: string | undefined) => (name ? "." + name.trim().split(/\s+/).join(".") : "");

interface Box {
  left: number;
  top: number;
  width: number;
}

// Where the button is in the page's own layout (offsets, which a sliding or scaling page doesn't
// change), as left and top of the room under them, in the coordinates of `node`'s containing block.
function find(page: HTMLElement, node: HTMLElement): Box | null {
  const cb = node.offsetParent as HTMLElement | null;
  if (!cb) return null;
  // The buttons the play bar ends with: all that carry either class (the controller's carries both, so
  // looking for one match per class finds it twice and never the gear). The right-most is the settings button.
  const found = new Set<HTMLElement>();
  for (const q of [sel(ps.MenuButton), sel(ps.ControllerConfigButton)])
    if (q) page.querySelectorAll<HTMLElement>(q).forEach((x) => found.add(x));
  const spots = [...found]
    .filter((x) => x.offsetWidth > 0)
    .map((b) => {
      let x = 0;
      let y = 0;
      let e: HTMLElement | null = b;
      while (e && e !== cb) {
        x += e.offsetLeft;
        y += e.offsetTop;
        e = e.offsetParent as HTMLElement | null;
      }
      return e === cb ? { left: x, top: y, w: b.offsetWidth, h: b.offsetHeight } : null;
    })
    .filter((x): x is { left: number; top: number; w: number; h: number } => !!x);
  if (!spots.length) return null;
  // Only the row the first one is on, and of that row the right-most.
  const row = Math.min(...spots.map((b) => b.top));
  spots.splice(0, spots.length, ...spots.filter((b) => b.top - row < 40));
  spots.sort((a, b) => a.left - b.left);
  spots.splice(0, spots.length - 1);
  // A page that scrolls inside a containing block that does not: what the page scrolled is taken off.
  const away = cb !== page && !page.contains(cb);
  const left = Math.min(...spots.map((b) => b.left)) - (away ? page.scrollLeft : 0);
  const right = Math.max(...spots.map((b) => b.left + b.w)) - (away ? page.scrollLeft : 0);
  const bottom = Math.max(...spots.map((b) => b.top + b.h)) - (away ? page.scrollTop : 0);
  return { left, top: bottom + 3, width: right - left };
}

export function BumperHint({ page, steam }: { page: HTMLElement; steam: boolean }) {
  const el = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  // The hint belongs to the page, so its place is worked out in the page's own layout, not from
  // where the page is drawn at this moment (it slides in): the hint then moves with the buttons.
  useLayoutEffect(() => {
    const node = el.current;
    if (!node) return;
    let last = "";
    let still = 0;
    const place = () => {
      const want = find(page, node);
      if (!want) {
        setReady(false);
        still = 0;
        last = "";
        return;
      }
      node.style.left = `${want.left}px`;
      node.style.top = `${want.top}px`;
      node.style.width = `${want.width}px`;
      // Shown once two looks in a row agree (a tenth of a second): before that the page is still settling into place.
      const key = `${want.left}|${want.top}|${want.width}`;
      still = key === last ? still + 1 : 0;
      last = key;
      if (still >= 1) setReady(true);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(page);
    page.addEventListener("scroll", place, { passive: true });
    // Quick looks while the page settles, then now and then (Steam lays the play bar out again as its state changes).
    let fast = window.setInterval(place, 50);
    const stopFast = window.setTimeout(() => {
      window.clearInterval(fast);
      fast = window.setInterval(place, 1000);
    }, 1500);
    return () => {
      ro.disconnect();
      page.removeEventListener("scroll", place);
      window.clearTimeout(stopFast);
      window.clearInterval(fast);
    };
  }, [page]);
  return createPortal(
    <div
      ref={el}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        textAlign: "center",
        zIndex: 5,
        pointerEvents: "none",
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.04em",
        color: "rgba(255, 255, 255, 0.7)",
        whiteSpace: "nowrap",
        opacity: ready ? 1 : 0,
        transition: "opacity 0.25s ease-out",
      }}
    >
      {steam ? t.hintBack : t.hintMore}
    </div>,
    page,
  );
}
