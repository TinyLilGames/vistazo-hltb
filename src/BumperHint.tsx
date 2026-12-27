import { playSectionClasses } from "@decky/ui";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { t } from "./i18n";

// A quiet reminder under the play bar's controller and menu buttons: R1 goes to Steam's own tabs (the
// activity feed, guides, screenshots), L1 comes back. Plain text, nothing in it takes focus, and a finger
// or the pointer goes through it. It is placed by where those two buttons are, and goes if they are not
// there or have scrolled off.
const ps = playSectionClasses as Record<string, string>;
const sel = (name: string | undefined) => (name ? "." + name.trim().split(/\s+/).join(".") : "");

interface Spot {
  left: number;
  top: number;
  width: number;
}

function find(page: HTMLElement): Spot | null {
  const rects = [sel(ps.ControllerConfigButton), sel(ps.MenuButton)]
    .map((s) => (s ? page.querySelector<HTMLElement>(s) : null))
    .filter((x): x is HTMLElement => !!x && x.offsetWidth > 0)
    .map((x) => x.getBoundingClientRect());
  if (!rects.length) return null;
  const left = Math.min(...rects.map((r) => r.left));
  const right = Math.max(...rects.map((r) => r.right));
  const bottom = Math.max(...rects.map((r) => r.bottom));
  const view = page.ownerDocument.defaultView?.innerHeight ?? 0;
  if (bottom <= 0 || bottom > view - 20) return null;
  return { left, top: bottom + 3, width: right - left };
}

export function BumperHint({ page, steam }: { page: HTMLElement; steam: boolean }) {
  const [spot, setSpot] = useState<Spot | null>(null);
  useEffect(() => {
    const place = () =>
      setSpot((o) => {
        const n = find(page);
        return o && n && o.left === n.left && o.top === n.top && o.width === n.width ? o : n;
      });
    place();
    const ro = new ResizeObserver(place);
    ro.observe(page);
    page.addEventListener("scroll", place, { passive: true });
    // Steam lays the play bar out again as its state changes (running, downloading): look again now and then.
    const timer = window.setInterval(place, 1000);
    return () => {
      ro.disconnect();
      page.removeEventListener("scroll", place);
      window.clearInterval(timer);
    };
  }, [page]);
  if (!spot) return null;
  return createPortal(
    <div
      key={steam ? "back" : "more"}
      style={{
        position: "fixed",
        left: spot.left,
        top: spot.top,
        width: spot.width,
        textAlign: "center",
        zIndex: 5,
        pointerEvents: "none",
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.04em",
        color: "rgba(255, 255, 255, 0.7)",
        whiteSpace: "nowrap",
        animation: "vz-hint-in 0.25s ease-out both",
      }}
    >
      <style>{"@keyframes vz-hint-in { from { opacity: 0; } to { opacity: 1; } } @media (prefers-reduced-motion: reduce) { [style*='vz-hint-in'] { animation: none !important; } }"}</style>
      {steam ? t.hintBack : t.hintMore}
    </div>,
    page.ownerDocument.body,
  );
}
