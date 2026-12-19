import { fetchNoCors } from "@decky/api";
import { useEffect, useState } from "react";
import { safe } from "./safe";

// How long to beat, from HowLongToBeat. This is the lookup of "HLTB for Deck" 2.1.0 (by morwy and
// contributors, MIT), ported with its logic intact: HowLongToBeat has no public API, so the plugin
// finds the search route in the site's own scripts, gets a short-lived token for it, searches by
// name, then reads each candidate's page until one lists this game's Steam id. The only change is
// where things are kept: local storage instead of localForage.
declare const appStore: any;

export interface HltbStats {
  mainStat: string; // hours, one decimal, or "--"
  mainPlusStat: string;
  completeStat: string;
  allStylesStat: string;
  gameId?: number;
  lastUpdatedAt: number; // ms
  version: number;
}
export const EMPTY_STAT = "--";
const STATS_VERSION = 2; // 2 matches more strictly than 1 did, so older entries refresh

// ----------------------------------------------------------------------------- storage
const STATS_KEY = "vistazo:hltb-stats";
const BOOT_KEY = "vistazo:hltb-bootstrap";
const readJson = <T,>(key: string, fallback: T): T => safe(() => JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback, fallback);
const writeJson = (key: string, value: unknown) => safe(() => localStorage.setItem(key, JSON.stringify(value)), undefined);

interface SearchAuth {
  token: string;
  hpKey?: string;
  hpVal?: string;
}
interface Bootstrap {
  searchUrl?: string;
  nextJsKey?: string;
  searchAuth?: SearchAuth & { searchUrl: string };
}
const getBoot = (): Bootstrap => readJson<Bootstrap>(BOOT_KEY, {});
const patchBoot = (patch: Bootstrap) => writeJson(BOOT_KEY, { ...getBoot(), ...patch });
const dropBoot = (...fields: (keyof Bootstrap)[]) => {
  const next = { ...getBoot() };
  for (const f of fields) delete next[f];
  writeJson(BOOT_KEY, next);
};

export function clearHltbCache() {
  safe(() => localStorage.removeItem(STATS_KEY), undefined);
  safe(() => localStorage.removeItem(BOOT_KEY), undefined);
  searchAuth = null;
  searchUrl = "";
  bootLoaded = false;
  nextJsKey = null;
  memo.clear();
}

// ----------------------------------------------------------------------------- matching helpers
export const normalize = (str: string): string =>
  str
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, " ") // any special character becomes a space
    .replace(/\s\s+/g, " ")
    .trim();

function levenshtein(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++)
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

// One spelling edit per five characters; sequel numbers must be identical.
export function titleMatchDistance(name: string, candidate: string): number {
  const maxEdits = Math.floor(Math.min(name.length, candidate.length) / 5);
  if (Math.abs(name.length - candidate.length) > maxEdits || name.match(/\d+/g)?.join(" ") !== candidate.match(/\d+/g)?.join(" ")) return Infinity;
  const distance = levenshtein(name, candidate);
  return distance <= maxEdits ? distance : Infinity;
}

// Steam app id -> HLTB game id, for renamed titles the search still misses.
const renamedGameFallbacks = new Map<number, number>([
  [409710, 1065], // BioShock: Legacy Edition
  [409720, 1066], // BioShock 2: Legacy Edition
  [8870, 1068], // BioShock Infinite: Legacy Edition
  [271590, 4064], // Grand Theft Auto V Legacy
  [33610, 1339], // Broken Sword 3 - the Sleeping Dragon (2003)
]);

// ----------------------------------------------------------------------------- bootstrap + auth
const DEFAULT_SEARCH_URL = "/api/search/site";
let searchUrl = "";
let searchAuth: SearchAuth | null = null;
let bootLoaded = false;
let nextJsKey: string | null = null;

const baseHeaders = () => ({
  "Content-Type": "application/json",
  Origin: "https://howlongtobeat.com",
  Referer: "https://howlongtobeat.com/",
});
const searchHeaders = (auth: SearchAuth) => {
  const h: Record<string, string> = { ...baseHeaders(), Authority: "howlongtobeat.com", "x-auth-token": auth.token };
  if (auth.hpKey && auth.hpVal) {
    h["x-hp-key"] = auth.hpKey;
    h["x-hp-val"] = auth.hpVal;
  }
  return h;
};

export function parseSearchAuth(data: unknown): SearchAuth | null {
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  const token = typeof d.token === "string" ? d.token : undefined;
  let hpKey: string | undefined;
  let hpVal: string | undefined;
  for (const [name, value] of Object.entries(d)) {
    if (typeof value !== "string") continue;
    const lower = name.toLowerCase();
    if (!hpKey && lower.includes("key")) hpKey = value;
    else if (!hpVal && lower.includes("val")) hpVal = value;
  }
  if (!token) return null;
  return hpKey && hpVal ? { token, hpKey, hpVal } : { token };
}

const escapeRegex = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// HLTB moved its search from single-segment routes (/api/bleed) to nested ones (/api/search/site):
// keep the whole path.
export function extractSearchUrlFromScript(script: string): string | null {
  if (!script.includes("searchTerms") || !script.includes("searchOptions")) return null;
  const pattern = /fetch\s*\(\s*["'`]\/api\/([a-zA-Z0-9_\/]+)[^"'`]*["'`]\s*,\s*{[^}]*method:\s*["'`]POST["'`][^}]*}/gi;
  const candidates: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = pattern.exec(script)) !== null) {
    if (!m[1]) continue;
    const path = m[1].replace(/\/+$/, "").replace(/\/init$/i, "");
    if (!path) continue;
    const url = `/api/${path}`;
    if (new RegExp(`\\/api\\/${escapeRegex(path)}\\/init`, "i").test(script)) return url;
    candidates.push(url);
  }
  return candidates[0] ?? null;
}

function scriptUrls(html: string, base: string): string[] {
  const out: string[] = [];
  const pattern = /<script\b[^>]*\bsrc=(["'])(.*?)\1[^>]*>/gi;
  let m: RegExpExecArray | null;
  while ((m = pattern.exec(html)) !== null) if (m[2]) out.push(new URL(m[2], `${base}/`).toString());
  return out;
}

async function ensureBootLoaded() {
  if (bootLoaded) return;
  bootLoaded = true;
  const boot = getBoot();
  searchUrl = boot.searchUrl || DEFAULT_SEARCH_URL;
  searchAuth =
    boot.searchAuth && boot.searchAuth.searchUrl === searchUrl
      ? { token: boot.searchAuth.token, hpKey: boot.searchAuth.hpKey, hpVal: boot.searchAuth.hpVal }
      : null;
  nextJsKey = boot.nextJsKey ?? null;
}

const dropSearchAuth = () => {
  searchAuth = null;
  dropBoot("searchAuth");
};

async function fetchSearchAuth(url: string): Promise<SearchAuth | null> {
  try {
    const response = await fetchNoCors(`https://howlongtobeat.com${url}/init?t=${Date.now()}`, { method: "GET", headers: baseHeaders() });
    if (response.status === 200) {
      const auth = parseSearchAuth(await response.json());
      if (auth) {
        searchUrl = url;
        searchAuth = auth;
        patchBoot({ searchUrl: url, searchAuth: { searchUrl: url, ...auth } });
      }
      return auth;
    }
    console.error("Vistazo/HLTB - failed to get auth token:", response.status);
  } catch (e) {
    console.error("Vistazo/HLTB - error fetching auth token:", e);
  }
  dropSearchAuth();
  return null;
}

async function discoverSearchUrl(): Promise<string | null> {
  try {
    const home = "https://howlongtobeat.com";
    const response = await fetchNoCors(home, { headers: baseHeaders() });
    if (response.status !== 200) return null;
    const html = await response.text();
    for (const src of scriptUrls(html, home)) {
      const u = new URL(src, `${home}/`);
      if (u.origin !== home || !u.pathname.endsWith(".js")) continue;
      const script = await fetchNoCors(u.toString(), { headers: baseHeaders() });
      if (script.status !== 200) continue;
      const found = extractSearchUrlFromScript(await script.text());
      if (found) return found;
    }
    return DEFAULT_SEARCH_URL;
  } catch (e) {
    console.error("Vistazo/HLTB", e);
  }
  return null;
}

async function fetchNextJsKey(): Promise<string | null> {
  try {
    const response = await fetchNoCors("https://howlongtobeat.com", { headers: baseHeaders() });
    if (response.status !== 200) return null;
    const html = await response.text();
    const m = html.match(/\/_next\/static\/([^"'\/]+)\/(?:_ssgManifest|_buildManifest)\.js/);
    return m?.[1] ?? null;
  } catch (e) {
    console.error("Vistazo/HLTB", e);
  }
  return null;
}

async function refreshSearchAuth(refreshPath = false): Promise<SearchAuth | null> {
  await ensureBootLoaded();
  if (refreshPath || searchUrl === "") {
    searchUrl = (await discoverSearchUrl()) || DEFAULT_SEARCH_URL;
    dropSearchAuth();
  }
  if (searchUrl === "") searchUrl = DEFAULT_SEARCH_URL;
  const auth = await fetchSearchAuth(searchUrl);
  if (auth !== null || refreshPath) return auth;
  dropSearchAuth();
  searchUrl = (await discoverSearchUrl()) || DEFAULT_SEARCH_URL;
  return fetchSearchAuth(searchUrl);
}

// Runs a request with the saved token; when HLTB refuses it, gets a new token, then re-discovers
// the route and tries once more.
async function withSearchAuth(call: (auth: SearchAuth) => Promise<Response>): Promise<Response | null> {
  await ensureBootLoaded();
  let auth = searchAuth || (await refreshSearchAuth());
  if (auth === null) return null;
  let results = await call(auth);
  if (results.status === 200) return results;
  dropSearchAuth();
  auth = await refreshSearchAuth();
  if (auth !== null) {
    results = await call(auth);
    if (results.status === 200) return results;
  }
  dropSearchAuth();
  auth = await refreshSearchAuth(true);
  if (auth === null) return null;
  return call(auth);
}

async function withNextJsKey(call: (key: string) => Promise<Response>): Promise<Response | null> {
  await ensureBootLoaded();
  nextJsKey = nextJsKey || (await fetchNextJsKey());
  if (nextJsKey === null) return null;
  patchBoot({ nextJsKey });
  const results = await call(nextJsKey);
  if (results.status === 200) return results;
  // The key may have expired: get a new one and try again.
  nextJsKey = null;
  dropBoot("nextJsKey");
  nextJsKey = await fetchNextJsKey();
  if (nextJsKey === null) return null;
  patchBoot({ nextJsKey });
  return call(nextJsKey);
}

// ----------------------------------------------------------------------------- HLTB requests
interface SearchItem {
  game_id: number;
  game_name: string;
  comp_all_count: number;
}
interface GameData {
  game_id: number;
  comp_main: number;
  comp_plus: number;
  comp_100: number;
  comp_all: number;
  profile_steam: number;
  profile_steam_alt?: number;
}

function searchBody(name: string, auth: SearchAuth): Record<string, unknown> {
  const data: Record<string, unknown> = {
    searchType: "games",
    searchTerms: name.split(" "),
    searchPage: 1,
    size: 20,
    searchOptions: {
      games: {
        userId: 0,
        platform: "",
        sortCategory: "name",
        rangeCategory: "main",
        rangeTime: { min: 0, max: 0 },
        gameplay: { perspective: "", flow: "", genre: "", difficulty: "" },
        modifier: "hide_dlc",
      },
      users: {},
      filter: "",
      sort: 0,
      randomizer: 0,
    },
  };
  if (auth.hpKey && auth.hpVal) data[auth.hpKey] = auth.hpVal;
  return data;
}

async function fetchSearchResults(appName: string): Promise<{ data: SearchItem[] } | null> {
  const response = await withSearchAuth((auth) =>
    fetchNoCors(`https://howlongtobeat.com${searchUrl}`, { method: "POST", headers: searchHeaders(auth), body: JSON.stringify(searchBody(appName, auth)) }),
  );
  if (!response || response.status !== 200) return null;
  const results = await response.json();
  if (!Array.isArray(results?.data)) return null;
  for (const item of results.data) {
    if (typeof item?.game_id !== "number" || typeof item?.game_name !== "string" || typeof item?.comp_all_count !== "number") return null;
    item.game_name = normalize(item.game_name);
  }
  return results;
}

async function fetchSteamAppDetails(appId: number): Promise<{ rawName: string; name: string } | null> {
  try {
    const response = await fetchNoCors(`https://store.steampowered.com/api/appdetails?appids=${appId}&l=en`);
    if (response.status !== 200) return null;
    const entry = (await response.json())?.[String(appId)];
    const name = entry?.success === true ? entry?.data?.name : undefined;
    return typeof name === "string" ? { rawName: name, name: normalize(name) } : null;
  } catch (e) {
    console.error("Vistazo/HLTB - error fetching English Steam app name:", e);
    return null;
  }
}

async function fetchGameData(gameId: number): Promise<GameData | null> {
  const response = await withNextJsKey((key) => fetchNoCors(`https://howlongtobeat.com/_next/data/${key}/game/${gameId}.json`, { method: "GET" }));
  if (!response || response.status !== 200) return null;
  const list = (await response.json())?.pageProps?.game?.data?.game;
  if (!Array.isArray(list) || list.length !== 1) return null;
  const g = list[0];
  const ok = ["comp_main", "comp_plus", "comp_100", "comp_all", "game_id", "profile_steam"].every((k) => typeof g?.[k] === "number");
  return ok ? g : null;
}

// An empty match (undefined) permits a retry. A failed request (null) stops the lookup.
async function findMatchingGame(results: { data: SearchItem[] }, appName: string, appId?: number, requireSteamIdMatch = false): Promise<GameData | null | undefined> {
  const cache = new Map<number, GameData>();
  const load = async (id: number) => cache.get(id) ?? (await fetchGameData(id));
  if (typeof appId === "number") {
    let alternate: GameData | undefined;
    for (const item of results.data) {
      const g = await fetchGameData(item.game_id);
      if (g === null) return alternate ?? null;
      if (g.profile_steam === appId) return g;
      if (!alternate && g.profile_steam_alt === appId) alternate = g; // a later result may list this edition as its primary id
      cache.set(item.game_id, g);
    }
    if (alternate) return alternate;
  }
  if (requireSteamIdMatch) return undefined;
  for (const item of results.data) if (item.game_name === appName) return load(item.game_id);
  // Small spelling differences are allowed only when HLTB has no conflicting Steam id.
  const close = results.data
    .filter((item) => {
      const g = cache.get(item.game_id);
      const alt = g?.profile_steam_alt;
      return (g?.profile_steam ?? 0) <= 0 && !(typeof alt === "number" && alt > 0);
    })
    .map((item) => ({ item, distance: titleMatchDistance(appName, item.game_name) }))
    .filter(({ distance }) => Number.isFinite(distance))
    .sort((a, b) => a.distance - b.distance || b.item.comp_all_count - a.item.comp_all_count);
  return close[0] ? load(close[0].item.game_id) : undefined;
}

const yearless = (title: string) => {
  const without = title.replace(/\s*(?:\([12]\d{3}\)|（[12]\d{3}）)\s*$/, "");
  return without === title ? undefined : normalize(without) || undefined;
};

async function mostCompatible(appName: string, appId?: number, hltbGameId?: number): Promise<GameData | null> {
  if (typeof hltbGameId === "number") return fetchGameData(hltbGameId);
  const name = normalize(appName);
  if (!name) return null;
  const results = await fetchSearchResults(name);
  if (!results) return null;
  const match = await findMatchingGame(results, name, appId);
  // A localized search can return unrelated results even when the English title matches.
  if (match !== undefined || appId === undefined) return match ?? null;
  const english = await fetchSteamAppDetails(appId);
  if (english?.name && english.name !== name) {
    const englishResults = await fetchSearchResults(english.name);
    if (!englishResults) return null;
    const m = await findMatchingGame(englishResults, english.name, appId);
    if (m !== undefined) return m;
  }
  const yearlessName = yearless(english?.rawName ?? "") ?? yearless(appName);
  if (yearlessName && yearlessName !== name && yearlessName !== english?.name) {
    const yr = await fetchSearchResults(yearlessName);
    if (!yr) return null;
    const m = await findMatchingGame(yr, yearlessName, appId, true);
    if (m !== undefined) return m;
  }
  const fallbackId = renamedGameFallbacks.get(appId);
  if (fallbackId === undefined) return null;
  const fb = await fetchGameData(fallbackId);
  return fb && (fb.profile_steam === appId || fb.profile_steam_alt === appId) ? fb : null;
}

const hours = (seconds: number) => (seconds > 0 ? (seconds / 60 / 60).toFixed(1) : EMPTY_STAT);

// ----------------------------------------------------------------------------- stats + caching
const HOUR = 60 * 60 * 1000;
const WEEK_H = 7 * 24;
const MONTH_H = 30 * 24;

function needsUpdate(cache: HltbStats, steamAppId?: number): boolean {
  const ageH = Math.abs(Date.now() - cache.lastUpdatedAt) / HOUR;
  if (cache.version !== STATS_VERSION) return cache.version !== 1 || ageH > 12;
  const o = steamAppId === undefined ? undefined : safe(() => appStore.GetAppOverviewByAppID(steamAppId), undefined);
  const release = o?.rt_steam_release_date || o?.rt_original_release_date || 0;
  const releaseAgeH = (Date.now() - release * 1000) / HOUR;
  const hasRelease = release > 0 && releaseAgeH >= 0;
  const recent = hasRelease && releaseAgeH <= MONTH_H;
  const complete = [cache.mainStat, cache.mainPlusStat, cache.completeStat, cache.allStylesStat].every((s) => s && s !== EMPTY_STAT);
  if (complete) return ageH > (recent ? WEEK_H : MONTH_H);
  return ageH > (hasRelease && !recent ? WEEK_H : 12);
}

const pending = new Map<number, Promise<HltbStats | null>>();
const memo = new Map<number, HltbStats>();

async function load(appId: number, appName: string, isSteamGame: boolean): Promise<HltbStats | null> {
  const steamAppId = isSteamGame ? appId : undefined;
  const all = readJson<Record<string, HltbStats>>(STATS_KEY, {});
  const cache = all[String(appId)];
  if (cache && !needsUpdate(cache, steamAppId)) return cache;
  try {
    const known = cache && cache.version === STATS_VERSION ? cache.gameId : undefined;
    const g = await mostCompatible(appName, steamAppId, known);
    if (!g) return null;
    const stats: HltbStats = {
      mainStat: hours(g.comp_main),
      mainPlusStat: hours(g.comp_plus),
      completeStat: hours(g.comp_100),
      allStylesStat: hours(g.comp_all),
      gameId: g.game_id,
      lastUpdatedAt: Date.now(),
      version: STATS_VERSION,
    };
    const fresh = readJson<Record<string, HltbStats>>(STATS_KEY, {});
    fresh[String(appId)] = stats;
    writeJson(STATS_KEY, fresh);
    return stats;
  } catch (e) {
    console.error("Vistazo/HLTB", e);
    return null;
  }
}

export function getHltbStats(appId: number, appName: string, isSteamGame: boolean): Promise<HltbStats | null> {
  const running = pending.get(appId);
  if (running) return running;
  const p = load(appId, appName, isSteamGame)
    .then((s) => {
      if (s) memo.set(appId, s);
      return s;
    })
    .finally(() => pending.delete(appId));
  pending.set(appId, p);
  return p;
}

// What the game page shows: the placeholder dashes until the stats arrive.
const placeholder = (): HltbStats => ({ mainStat: EMPTY_STAT, mainPlusStat: EMPTY_STAT, completeStat: EMPTY_STAT, allStylesStat: EMPTY_STAT, lastUpdatedAt: Date.now(), version: STATS_VERSION });

export function useHltb(appId: number, appName: string, isSteamGame: boolean): HltbStats {
  const [stats, set] = useState<HltbStats>(() => memo.get(appId) ?? placeholder());
  useEffect(() => {
    let alive = true;
    set(memo.get(appId) ?? placeholder());
    if (appId && appName) getHltbStats(appId, appName, isSteamGame).then((s) => alive && s && set(s)).catch(console.error);
    return () => {
      alive = false;
    };
  }, [appId, appName]);
  return stats;
}
