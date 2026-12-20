import { fetchNoCors } from "@decky/api";
import { useEffect, useState } from "react";

// Live player counts, as in "PlayCount" (itsOwen, BSD-3-Clause): Steam's own current-players
// number, refreshed every 30 seconds while it is on screen, kept five minutes between looks.
const API = "https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/";
const REFRESH = 30_000;
const TTL = 5 * 60_000;

// Badge colours by how many are playing (PlayCount's thresholds).
export const BADGE = { veryHigh: "#e80e0e", high: "#CFB53B", medium: "#A6A6A6", low: "#CD7F32", normal: "#4B9EEA" };
export const badgeColor = (n: number): string => (n > 50000 ? BADGE.veryHigh : n > 10000 ? BADGE.high : n > 5000 ? BADGE.medium : n > 1000 ? BADGE.low : BADGE.normal);

export const formatCount = (n: number) => new Intl.NumberFormat("en-US").format(n);
export const chartsUrl = (appid: number) => `https://steamcharts.com/app/${appid}`;

const cache = new Map<number, { at: number; count: number }>();
export const clearPlayerCache = () => {
  cache.clear();
};

export async function fetchPlayerCount(appid: number, force = false): Promise<number | null> {
  const hit = cache.get(appid);
  if (hit && !force && Date.now() - hit.at < TTL) return hit.count;
  try {
    const response = await fetchNoCors(`${API}?appid=${appid}`, { method: "GET", headers: { Accept: "application/json" } });
    const data = JSON.parse(await response.text());
    if (data?.response?.result === 1 && typeof data.response.player_count === "number") {
      cache.set(appid, { at: Date.now(), count: data.response.player_count });
      return data.response.player_count;
    }
  } catch (e) {
    console.error("Vistazo/PlayCount", e);
  }
  return null;
}

// undefined while it loads; null when Steam has no number for this game.
export function usePlayerCount(appid: number, enabled: boolean): number | null | undefined {
  const [count, set] = useState<number | null | undefined>(cache.get(appid)?.count);
  useEffect(() => {
    let alive = true;
    set(cache.get(appid)?.count);
    if (!enabled) return;
    const tick = (force: boolean) => fetchPlayerCount(appid, force).then((c) => alive && set(c));
    tick(false);
    const every = window.setInterval(() => tick(true), REFRESH);
    return () => {
      alive = false;
      window.clearInterval(every);
    };
  }, [appid, enabled]);
  return count;
}
