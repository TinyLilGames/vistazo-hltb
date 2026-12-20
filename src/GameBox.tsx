import { Button, Focusable, Navigation } from "@decky/ui";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { FaCircle, FaGamepad, FaGlobe, FaPowerOff, FaSignal, FaUsers, FaWifi } from "react-icons/fa";
import { t } from "./i18n";
import { useHltb } from "./hltb";
import { badgeColor, chartsUrl, formatCount, usePlayerCount } from "./players";
import { useSettings } from "./settings";

// The box on a game's page: how long to beat (HLTB for Deck) and the live player count (PlayCount),
// with the options each of those plugins has, set in Vistazo's settings.
// A block is placed by its position in percent: left X% and top Y%, shifted back by the same X% and Y% of
// its own size, so 0 is the edge, 50 the middle and 100 the opposite edge: it never leaves the box.
const place = (x: number, y: number): CSSProperties => ({
  position: "absolute",
  left: `${x}%`,
  top: `${y}%`,
  transform: `translate(-${x}%, -${y}%)`,
  maxWidth: "100%",
});
const isSteamId = (appid: number) => appid > 0 && appid < 2_000_000_000;

export function GameBox({ appid, name }: { appid: number; name: string }) {
  return (
    <div className="vz-box">
      <PlayersBlock appid={appid} />
      <HltbBlock appid={appid} name={name} />
    </div>
  );
}

// ----------------------------------------------------------------------------- how long to beat
function HltbBlock({ appid, name }: { appid: number; name: string }) {
  const s = useSettings();
  const stats = useHltb(appid, name, isSteamId(appid));
  const cells = [
    { on: s.hltbMain, stat: stats.mainStat, label: t.hltbMain },
    { on: s.hltbMainPlus, stat: stats.mainPlusStat, label: t.hltbMainPlus },
    { on: s.hltbComplete, stat: stats.completeStat, label: t.hltbComplete },
    { on: s.hltbAllStyles, stat: stats.allStylesStat, label: t.hltbAllStyles },
  ].filter((c) => c.on);
  const details = s.hltbDetails && !!stats.gameId;
  if (!cells.length && !details) return null;
  // The appearance options (text size, shadow) only apply once "customise" is on, as in HLTB for Deck.
  const style: CSSProperties = place(s.hltbX, s.hltbY);
  if (s.hltbCustom) {
    (style as any)["--hltb-text-scale"] = String(s.hltbTextScale / 100);
    if (s.hltbTextShadow) (style as any)["--hltb-text-shadow"] = "0 1px 3px rgba(0, 0, 0, 0.9)";
  }
  return (
    <Focusable className="vz-hltb" style={style} flow-children="row">
      <ul className="vz-hltb-row">
        {cells.map((c) => (
          <li key={c.label}>
            <p className="vz-hltb-time">
              {c.stat} {t.hltbHours}
            </p>
            <p className="vz-hltb-label">{c.label}</p>
          </li>
        ))}
      </ul>
      {details && (
        <Focusable
          className="vz-hltb-details"
          onActivate={() => Navigation.NavigateToExternalWeb(`https://howlongtobeat.com/game/${stats.gameId}`)}
          onClick={() => Navigation.NavigateToExternalWeb(`https://howlongtobeat.com/game/${stats.gameId}`)}
        >
          {t.hltbViewDetails}
        </Focusable>
      )}
    </Focusable>
  );
}

// ----------------------------------------------------------------------------- player count
const ICONS: Record<string, any> = { dot: FaCircle, signal: FaSignal, wifi: FaWifi, globe: FaGlobe, users: FaUsers, gamepad: FaGamepad, power: FaPowerOff };
const shadow = (hex: string) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return `drop-shadow(0 0 2px rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, 0.5))`;
};

// Counts up to the number, easing out (PlayCount's animated counter).
function Counter({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = from.current;
    let raf = 0;
    let t0: number | undefined;
    const step = (ts: number) => {
      t0 ??= ts;
      const p = Math.min((ts - t0) / 1000, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = Math.round(start + (value - start) * eased);
      setShown(v);
      from.current = v;
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span>{formatCount(shown)}</span>;
}

function PlayersBlock({ appid }: { appid: number }) {
  const s = useSettings();
  const steam = isSteamId(appid);
  const count = usePlayerCount(appid, s.players && steam);
  if (!s.players || !steam || count === null) return null; // no number from Steam: nothing to show
  const Icon = ICONS[s.playersIcon] ?? FaCircle;
  const iconColor = s.playersCustomColors ? s.playersIconColor : "#4CAF50";
  const iconSize = Math.floor(14 * s.playersSize);
  const loading = count === undefined;
  const color = s.playersCustomColors ? s.playersBadgeColor : loading ? "#686868" : badgeColor(count);
  return (
    <div className="vz-players" style={place(s.playersX, s.playersY)}>
      <Button
        className="vz-players-badge"
        onClick={() => Navigation.NavigateToExternalWeb(chartsUrl(appid))}
        style={{
          display: "inline-flex",
          alignItems: "center",
          width: "auto",
          minWidth: "auto",
          padding: `${4 * s.playersSize}px ${8 * s.playersSize}px`,
          backgroundColor: color,
          borderRadius: s.playersRounded ? `${12 * s.playersSize}px` : "0px",
          fontSize: `${12 * s.playersSize}px`,
          color: s.playersCustomColors ? s.playersTextColor : "#ffffff",
          boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
          border: "none",
          opacity: loading ? 0.6 : 1,
          transition: "all 0.2s ease",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", marginRight: `${6 * s.playersSize}px` }}>
          <Icon color={iconColor} size={iconSize} style={{ filter: shadow(iconColor), minWidth: `${iconSize}px` }} />
        </span>
        <span style={{ display: "inline-flex", gap: 4 }}>
          {loading ? "…" : s.playersAnimate ? <Counter value={count} /> : <span>{formatCount(count)}</span>}
          {!s.playersHideOnline && !loading && <span>{t.playersOnline}</span>}
        </span>
      </Button>
    </div>
  );
}
