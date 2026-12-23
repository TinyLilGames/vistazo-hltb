import { useLayoutEffect, useRef } from "react";
import { pageNear } from "./Panel";

// Keeps a non-Steam game's page (an emulated game, a shortcut) from sliding up and down: the page is
// one screen, as Vistazo's own are. It draws nothing and wraps nothing, so touch and the gamepad
// reach Steam's own buttons as before; it only fixes the page it sits in. (Steam may scroll the page
// by code when focus moves; "clip" stops that, and the snap-back catches anything left.)
export function PageLock() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let page: HTMLElement | null = null;
    const snap = () => {
      if (page?.scrollTop) page.scrollTop = 0;
    };
    // The page may be drawn a moment after this piece: look again a few times.
    const lock = () => {
      page = pageNear(el);
      if (!page) return false;
      page.style.setProperty("overflow", "clip", "important");
      page.scrollTop = 0;
      page.addEventListener("scroll", snap, { passive: true });
      return true;
    };
    let tries = 0;
    const timer = lock() ? 0 : window.setInterval(() => (lock() || ++tries > 10) && clearInterval(timer), 300);
    return () => {
      clearInterval(timer);
      page?.removeEventListener("scroll", snap);
      page?.style.removeProperty("overflow");
    };
  }, []);
  return <div ref={ref} style={{ display: "none" }} />;
}
