import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GameInfo, getGameInfo } from "./gameInfo";
import { pageNear } from "./Panel";
import { t } from "./i18n";

// A card on a non-Steam game's page (Steam shows nothing about those games): year, developer, genre and
// platform, and a short description, in the bottom left of the first screen. It only shows; it takes
// no focus and no touches, so Steam's own page works as before.
export function InfoCard({ name }: { name: string }) {
  const marker = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState<HTMLElement | null>(null);
  const [info, setInfo] = useState<GameInfo | null>(null);

  useLayoutEffect(() => {
    const el = marker.current;
    if (!el) return;
    const find = () => {
      const p = pageNear(el);
      if (!p) return false;
      if (getComputedStyle(p).position === "static") p.style.setProperty("position", "relative");
      setPage(p);
      return true;
    };
    let tries = 0;
    const timer = find() ? 0 : window.setInterval(() => (find() || ++tries > 10) && clearInterval(timer), 300);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    let alive = true;
    getGameInfo(name).then((i) => alive && setInfo(i));
    return () => void (alive = false);
  }, [name]);

  const facts = info ? [info.year, info.developer, info.genre, info.platform].filter(Boolean).join("  ·  ") : "";
  return (
    <>
      <div ref={marker} style={{ display: "none" }} />
      {page &&
        info &&
        createPortal(
          <div className="vz-info">
            <style>{CSS}</style>
            {facts && <div className="vz-info-facts">{facts}</div>}
            {info.blurb && <div className="vz-info-blurb">{info.blurb}</div>}
            <div className="vz-info-credit">{t.infoCredit}</div>
          </div>,
          page,
        )}
    </>
  );
}

const CSS = `
.vz-info {
  position: absolute;
  left: 4vw;
  bottom: 84px;
  width: min(46vw, 640px);
  z-index: 3;
  pointer-events: none;
  color: #fff;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.9);
}
.vz-info-facts { font-size: 15px; font-weight: 600; opacity: 0.95; margin-bottom: 6px; }
.vz-info-blurb {
  font-size: 14px; line-height: 1.4; opacity: 0.85;
  display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden;
}
.vz-info-credit { font-size: 11px; opacity: 0.45; margin-top: 6px; }
`;
