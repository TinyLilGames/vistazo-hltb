import { playSectionClasses } from "@decky/ui";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { t } from "./i18n";

// A quiet reminder under the play bar's controller and menu buttons: R1 goes to Steam's own tabs (the
// activity feed, guides, screenshots), L1 comes back. Plain text, nothing in it takes focus, and a finger
// or the pointer goes through it. It is placed by where those two buttons are, inside the page itself
// (so it fades and moves with the page), and shows only once the buttons have stopped moving.
const ps = playSectionClasses as Record<string, string>;
const sel = (name: string | undefined) => (name ? "." + name.trim().split(/\s+/).join(".") : "");

interface Box {
  left: number;
  top: number;
  width: number;
}

// Where the two buttons are on screen, and the room under them.
function find(page: HTMLElement): Box | null {
  const rects = [sel(ps.ControllerConfigButton), sel(ps.MenuButton)]
    .map((s) => (s ? page.querySelector<HTMLElement>(s) : null))
    .filter((x): x is HTMLElement => !!x && x.offsetWidth > 0)
    .map((x) => x.getBoundingClientRect());
  if (!rects.length) return null;
  const left = Math.min(...rects.map((r) => r.left));
  const right = Math.max(...rects.map((r) => r.right));
  const bottom = Math.max(...rects.map((r) => r.bottom));
  return { left, top: bottom + 3, width: right - left };
}

export function BumperHint({ page, steam }: { page: HTMLElement; steam: boolean }) {
  const el = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  // The hint belongs to the page, so its place is worked out against the page's own layout: put at the
  // corner of its containing block, measure, and move by the difference to where the buttons are.
  useLayoutEffect(() => {
    const node = el.current;
    if (!node) return;
    let last = "";
    let still = 0;
    const place = () => {
      const want = find(page);
      if (!want) {
        setReady(false);
        still = 0;
        last = "";
        return;
      }
      node.style.left = "0px";
      node.style.top = "0px";
      const at = node.getBoundingClientRect();
      node.style.left = `${want.left - at.left}px`;
      node.style.top = `${want.top - at.top}px`;
      node.style.width = `${want.width}px`;
      // Shown once two looks in a row agree: before that the page is still settling into place.
      const key = `${want.left}|${want.top}|${want.width}`;
      still = key === last ? still + 1 : 0;
      last = key;
      if (still >= 2) setReady(true);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(page);
    // Quick looks while the page settles, then now and then (Steam lays the play bar out again as its state changes).
    let fast = window.setInterval(place, 100);
    const stopFast = window.setTimeout(() => {
      window.clearInterval(fast);
      fast = window.setInterval(place, 1000);
    }, 1500);
    return () => {
      ro.disconnect();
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
