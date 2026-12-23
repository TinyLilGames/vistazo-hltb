import { Focusable, Navigation, playSectionClasses } from "@decky/ui";
import { useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { safe } from "./safe";
import { t } from "./i18n";

const ps = playSectionClasses as Record<string, string>;
const sel = (name: string | undefined) => (name ? "." + name.trim().split(/\s+/).join(".") : "");

const open = (appid: number) =>
  safe(() => Navigation.NavigateToSteamWeb(`https://steamcommunity.com/app/${appid}`), undefined);

// A round Hub button on the play bar, left of the controller and menu buttons, with their look
// (it takes their class, so size, colour and the focus ring follow them). It opens the game's Community
// Hub. It is drawn into the page next to Steam's buttons but belongs to the panel, so the gamepad and
// touch reach it like any other button, and nothing wraps the page.
export function HubIcon({ page, appid }: { page: HTMLElement; appid: number }) {
  const [at, setAt] = useState<{ left: number; top: number; size: number; icon: number } | null>(null);

  const place = () => {
    const el = page.querySelector<HTMLElement>("[data-vz-hub]");
    const refs = [sel(ps.ControllerConfigButton), sel(ps.MenuButton)]
      .map((s) => (s ? page.querySelector<HTMLElement>(s + ":not([data-vz-hub])") : null))
      .filter((x): x is HTMLElement => !!x && x.getBoundingClientRect().width > 0);
    const parent = el?.offsetParent;
    if (!el || !refs.length || !parent) return setAt(null);
    const rects = refs.map((r) => r.getBoundingClientRect());
    const first = rects.reduce((a, b) => (b.left < a.left ? b : a));
    const base = parent.getBoundingClientRect();
    const svg = refs[0].querySelector("svg")?.getBoundingClientRect().width;
    const next = {
      left: Math.round(first.left - base.left - first.width - 8),
      top: Math.round(first.top - base.top),
      size: Math.round(first.width),
      icon: Math.round(svg || first.width * 0.5),
    };
    setAt((old) => (old && old.left === next.left && old.top === next.top && old.size === next.size ? old : next));
  };

  useLayoutEffect(() => {
    place();
    const ro = new ResizeObserver(place);
    ro.observe(page);
    // Steam lays the play bar out again as its state changes (running, downloading); look again now and then.
    const timer = window.setInterval(place, 1500);
    return () => {
      ro.disconnect();
      window.clearInterval(timer);
    };
  }, [page]);
  useEffect(place, [at === null]);

  return createPortal(
    <div
      data-vz-hub=""
      style={{
        position: "absolute",
        left: at?.left ?? 0,
        top: at?.top ?? 0,
        width: at?.size,
        height: at?.size,
        margin: 0,
        zIndex: 10,
        visibility: at ? "visible" : "hidden",
      }}
    >
      <Focusable
        className={ps.MenuButton}
        noFocusRing
        style={{ width: "100%", height: "100%", margin: 0 }}
        onActivate={() => open(appid)}
        onOKActionDescription={t.hub}
      >
        <svg width={at?.icon ?? 20} height={at?.icon ?? 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="12" r="9" />
          <ellipse cx="12" cy="12" rx="4" ry="9" />
          <path d="M3 12h18" />
        </svg>
      </Focusable>
    </div>,
    page,
  );
}
