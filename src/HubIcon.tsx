import { Focusable, GamepadButton, Navigation, playSectionClasses } from "@decky/ui";
import { useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { navFocus } from "./focus";
import { safe } from "./safe";
import { t } from "./i18n";

const ps = playSectionClasses as Record<string, string>;
const sel = (name: string | undefined) => (name ? "." + name.trim().split(/\s+/).join(".") : "");

const open = (appid: number) =>
  safe(() => Navigation.NavigateToSteamWeb(`https://steamcommunity.com/app/${appid}`), undefined);

interface Spot {
  host: HTMLElement; // the play bar's own button row, where Steam's buttons are
  left: number;
  top: number;
  size: number;
  icon: number;
}

// Steam's controller and menu buttons on the play bar, leftmost first.
const steamButtons = (page: HTMLElement): HTMLElement[] =>
  [sel(ps.ControllerConfigButton), sel(ps.MenuButton)]
    .map((s) => (s ? page.querySelector<HTMLElement>(s + ":not([data-vz-hub] *)") : null))
    .filter((x): x is HTMLElement => !!x && x.offsetWidth > 0)
    .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);

// The selectable thing right before `el` on its row (the Play button, normally).
function leftOf(page: HTMLElement, el: HTMLElement): HTMLElement | null {
  const r = el.getBoundingClientRect();
  let best: HTMLElement | null = null;
  let bestRight = -Infinity;
  for (const c of page.querySelectorAll<HTMLElement>("[tabindex]")) {
    if (c === el || el.contains(c) || c.contains(el)) continue;
    const cr = c.getBoundingClientRect();
    if (!cr.width || Math.abs(cr.top + cr.height / 2 - (r.top + r.height / 2)) > r.height / 2) continue;
    if (cr.right <= r.left + 4 && cr.right > bestRight) {
      best = c;
      bestRight = cr.right;
    }
  }
  return best;
}

// A round Hub button on the play bar, left of the controller and menu buttons, with their look (it takes
// their class, so size, colour and the focus ring follow them). It opens the game's Community Hub. It is
// placed inside the play bar's own row by the row's layout numbers, so it stays where it is put, and
// belongs to the panel for taps; Steam's gamepad movement doesn't know it is there, so left and right
// around it are handled here. Nothing wraps the page.
export function HubIcon({ page, appid }: { page: HTMLElement; appid: number }) {
  const [spot, setSpot] = useState<Spot | null>(null);

  const place = () => {
    const [ref, next2] = steamButtons(page);
    const host = ref?.parentElement;
    if (!ref || !host) return setSpot(null);
    const size = ref.offsetWidth;
    // The same space Steam leaves between its own two buttons, measured, so the row looks evenly spaced.
    const gap = next2 && next2.parentElement === host ? Math.max(0, next2.offsetLeft - (ref.offsetLeft + ref.offsetWidth)) : 10;
    const svg = ref.querySelector("svg");
    const next: Spot = {
      host,
      left: ref.offsetLeft - size - gap,
      top: ref.offsetTop,
      size,
      icon: Math.round(svg?.getBoundingClientRect().width || size * 0.5),
    };
    setSpot((o) =>
      o && o.host === host && o.left === next.left && o.top === next.top && o.size === size ? o : next,
    );
  };

  useLayoutEffect(() => {
    place();
    const ro = new ResizeObserver(place);
    ro.observe(page);
    // Steam lays the play bar out again as its state changes (running, downloading); look again now and then.
    const timer = window.setInterval(place, 1000);
    return () => {
      ro.disconnect();
      window.clearInterval(timer);
    };
  }, [page]);

  // Left and right across the new button.
  useEffect(() => {
    const doc = page.ownerDocument;
    const onDirection = (e: any) => {
      const b = e?.detail?.button;
      if (b !== GamepadButton.DIR_LEFT && b !== GamepadButton.DIR_RIGHT) return;
      const mine = page.querySelector<HTMLElement>("[data-vz-hub] > *");
      const at = (e.target as Element | null)?.closest?.<HTMLElement>("[tabindex]");
      if (!mine || !at || !page.contains(at)) return;
      const steam = steamButtons(page)[0];
      const before = leftOf(page, mine);
      let to: HTMLElement | null = null;
      if (at === mine) to = b === GamepadButton.DIR_RIGHT ? steam : before;
      else if (b === GamepadButton.DIR_RIGHT && at === before) to = mine;
      else if (b === GamepadButton.DIR_LEFT && at === steam) to = mine;
      if (!to) return;
      e.stopPropagation();
      e.preventDefault();
      navFocus(to);
    };
    doc.addEventListener("vgp_ondirection", onDirection, true);
    return () => doc.removeEventListener("vgp_ondirection", onDirection, true);
  }, [page]);

  if (!spot) return null;
  return createPortal(
    <div
      data-vz-hub=""
      style={{
        position: "absolute",
        left: spot.left,
        top: spot.top,
        width: spot.size,
        height: spot.size,
        margin: 0,
        zIndex: 10,
      }}
    >
      <Focusable
        className={ps.MenuButton}
        noFocusRing
        style={{ width: "100%", height: "100%", margin: 0 }}
        onActivate={() => open(appid)}
        onOKActionDescription={t.hub}
      >
        <svg width={spot.icon} height={spot.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {/* a hub with four spokes: one circle in the middle, one in each corner, joined along the diagonals */}
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="4.5" cy="4.5" r="2.6" />
          <circle cx="19.5" cy="4.5" r="2.6" />
          <circle cx="4.5" cy="19.5" r="2.6" />
          <circle cx="19.5" cy="19.5" r="2.6" />
          <path d="M8.8 8.8 6.3 6.3M15.2 8.8l2.5-2.5M8.8 15.2l-2.5 2.5M15.2 15.2l2.5 2.5" />
        </svg>
      </Focusable>
    </div>,
    spot.host,
  );
}
