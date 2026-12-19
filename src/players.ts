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
const trends = new Map<number, { at: number; points: number[] }>();
export const clearPlayerCache = () => {
  cache.clear();
  trends.clear();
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

// ----------------------------------------------------------------------------- 30-day graph
// SteamCharts' history for the game (the same data PlayCount's stats window draws): the last 30
// days, thinned to at most ~120 points (averages) so the line is smooth and light to draw.
const DAYS = 30;
const TREND_TTL = 30 * 60_000;
export const TREND_POINTS = 120;

export function thin(values: number[], to = TREND_POINTS): number[] {
  if (values.length <= to) return values;
  const out: number[] = [];
  for (let i = 0; i < to; i++) {
    const a = Math.floor((i * values.length) / to);
    const b = Math.max(a + 1, Math.floor(((i + 1) * values.length) / to));
    const slice = values.slice(a, b);
    out.push(slice.reduce((x, y) => x + y, 0) / slice.length);
  }
  return out;
}

export async function fetchTrend(appid: number): Promise<number[] | null> {
  const hit = trends.get(appid);
  if (hit && Date.now() - hit.at < TREND_TTL) return hit.points;
  try {
    const response = await fetchNoCors(`https://steamcharts.com/app/${appid}/chart-data.json`, { method: "GET" });
    if (response.status !== 200) return null;
    const rows: unknown = JSON.parse(await response.text());
    if (!Array.isArray(rows) || rows.length < 2) return null;
    const pairs = rows.filter((r): r is [number, number] => Array.isArray(r) && typeof r[0] === "number" && typeof r[1] === "number");
    if (pairs.length < 2) return null;
    const since = pairs[pairs.length - 1][0] - DAYS * 24 * 3600 * 1000;
    const points = thin(pairs.filter((r) => r[0] >= since).map((r) => r[1]));
    if (points.length < 2) return null;
    trends.set(appid, { at: Date.now(), points });
    return points;
  } catch (e) {
    console.error("Vistazo/PlayCount trend", e);
    return null;
  }
}

// undefined while it loads; null when there is no history to draw.
export function useTrend(appid: number, enabled: boolean): number[] | null | undefined {
  const [points, set] = useState<number[] | null | undefined>(trends.get(appid)?.points);
  useEffect(() => {
    let alive = true;
    set(trends.get(appid)?.points);
    if (enabled) fetchTrend(appid).then((p) => alive && set(p));
    return () => {
      alive = false;
    };
  }, [appid, enabled]);
  return points;
}
