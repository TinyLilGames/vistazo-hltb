import { useLayoutEffect, useRef } from "react";
import { pageOf } from "./Panel";

// Keeps a non-Steam game's page (an emulated game, a shortcut) from sliding up and down: the page is
// one screen, as Vistazo's own are. It draws nothing and wraps nothing, so touch and the gamepad
// reach Steam's own buttons as before; it only fixes the page it sits in. (Steam may scroll the page
// by code when focus moves; "clip" stops that, and the snap-back catches anything left.)
export function PageLock() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const page = el && pageOf(el);
    if (!page) return;
    page.style.setProperty("overflow", "clip", "important");
    page.scrollTop = 0;
    const snap = () => {
      if (page.scrollTop) page.scrollTop = 0;
    };
    page.addEventListener("scroll", snap, { passive: true });
    return () => {
      page.removeEventListener("scroll", snap);
      page.style.removeProperty("overflow");
    };
  }, []);
  return <div ref={ref} style={{ display: "none" }} />;
}
