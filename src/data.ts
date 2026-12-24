import { safe } from "./safe";
import { t } from "./i18n";
import { isUnloaded } from "./lifecycle";

declare const appStore: any;
declare const appDetailsStore: any;
declare const SteamClient: any;

export interface Achievement {
  id: string;
  name: string;
  description: string;
  image: string;
  achieved: boolean;
  hidden: boolean;
  globalPercent: number;
  progress: number | null; // 0..1 when the game reports partial progress
  unlockedAt: number; // unix seconds when it was earned, 0 when unknown
}

export interface AchievementSummary {
  total: number;
  achieved: number;
  next: Achievement[];
  rarest: Achievement | null; // of the ones earned, the one fewest players have
  recent: Achievement | null; // the one earned last
  // Whether Steam already knew how many players have each one. The first read of a game often comes
  // without it (every share is 0): the order of `next` means nothing then, so ask again shortly.
  rated: boolean;
}

// Steam splits some games' achievements in sets: the base game and one per expansion. How many are
// finished, from the progress Steam keeps on the Deck; null for a game with a single set.
declare const appAchievementProgressCache: any;
export function achievementSets(appid: number): { done: number; total: number } | null {
  const p = safe(() => appAchievementProgressCache.m_achievementProgress?.mapCache?.get(appid), undefined);
  const sum = (a: unknown, b: unknown) => (Number(a) || 0) + (Number(b) || 0);
  const total = sum(p?.groups_total_base, p?.groups_total_dlc);
  if (total < 2) return null;
  return { done: Math.min(total, sum(p.groups_completed_base, p.groups_completed_dlc)), total };
}

export interface GameFacts {
  tags: string[];
  year: string | null;
  sizeBytes: number;
  deckCompat: number; // 0 unknown, 1 unsupported, 2 playable, 3 verified
  minutesTwoWeeks: number;
  snippet: string;
  name: string;
}

export function getFacts(appid: number): GameFacts | null {
  const o: any = safe(() => appStore.GetAppOverviewByAppID(appid), null);
  if (!o) return null;
  const tags: string[] = safe(
    () =>
      (o.store_tag ?? [])
        .slice(0, 2)
        .map((t: number) => appStore.GetLocalizationForStoreTag(t))
        .filter((t: unknown) => typeof t === "string" && t.length > 0),
    [],
  );
  const y = safe(() => String(o.GetCanonicalReleaseYear?.() ?? ""), "");
  const year = y && y !== "0" ? y : null;
  const snippet: string = safe(() => appDetailsStore.GetDescriptions(appid).strSnippet, "");
  return {
    tags,
    year,
    sizeBytes: Number(o.size_on_disk ?? 0) || 0,
    deckCompat: Number(o.steam_deck_compat_category ?? 0) || 0,
    minutesTwoWeeks: Number(o.minutes_playtime_last_two_weeks ?? 0) || 0,
    snippet,
    name: String(o.display_name ?? ""),
  };
}

const achCache = new Map<number, AchievementSummary | null>();

// Achievement counts kept on the Deck between sessions, so the home shows them the moment a cover
// is selected. They only change while playing: they are refreshed when a game closes, when a game
// page reads its achievements, and in the background for games not seen yet or not read for a day.
export interface AchievementCount {
  achieved: number;
  total: number; // 0: the game has no achievements
  savedAt: number; // ms
}
const COUNTS_KEY = "vistazo:achievement-counts";
let counts: Record<string, [number, number, number]> | null = null;
function countStore() {
  if (counts) return counts;
  counts = {};
  try {
    // Only what we wrote ourselves: anything else in there (an edited or damaged value) is dropped.
    const stored = JSON.parse(localStorage.getItem(COUNTS_KEY) ?? "{}");
    if (stored && typeof stored === "object" && !Array.isArray(stored))
      for (const [id, c] of Object.entries(stored))
        if (/^\d+$/.test(id) && Array.isArray(c) && c.length === 3 && c.every((n) => Number.isFinite(n)))
          counts[id] = c as [number, number, number];
  } catch {
    /* unreadable: start empty */
  }
  return counts;
}
let saveTimer: ReturnType<typeof setTimeout> | null = null;
function saveCount(appid: number, achieved: number, total: number) {
  countStore()[appid] = [achieved, total, Date.now()];
  // One write for a burst of updates (the background fill reads many games in a row).
  if (!saveTimer)
    saveTimer = setTimeout(() => {
      saveTimer = null;
      try {
        localStorage.setItem(COUNTS_KEY, JSON.stringify(counts));
      } catch {
        /* storage full or unavailable: counts stay for this session */
      }
    }, 1000);
}
export function savedCount(appid: number): AchievementCount | null {
  const c = countStore()[appid];
  return c ? { achieved: c[0], total: c[1], savedAt: c[2] } : null;
}
export const DAY = 24 * 60 * 60 * 1000;

// Medals: how far a game's achievements have got, the same ladder on the home and the game page.
// A third, two thirds, almost all, all of them.
export type Medal = "bronze" | "silver" | "gold" | "platinum";
export function medal(achieved: number, total: number): Medal | null {
  if (!total || achieved <= 0) return null;
  if (achieved >= total) return "platinum";
  const share = achieved / total;
  return share < 1 / 3 ? "bronze" : share < 2 / 3 ? "silver" : "gold";
}

// Refreshes the saved count of a game's Steam achievements.
export function loadCount(appid: number, refresh = false): Promise<unknown> {
  void refresh;
  return loadAchievements(appid);
}

export function cachedAchievements(appid: number) {
  return achCache.get(appid);
}

// null: the game has no achievements; undefined: they couldn't be read this time (try again later).
// The game page, the home and the background fill may ask for the same game at once: one read.
const reading = new Map<number, Promise<AchievementSummary | null | undefined>>();
export function loadAchievements(appid: number): Promise<AchievementSummary | null | undefined> {
  let p = reading.get(appid);
  if (!p) {
    p = readAchievements(appid).finally(() => reading.delete(appid));
    reading.set(appid, p);
  }
  return p;
}

// A read Steam never answers must not hold the shared read above for the rest of the session.
const READ_TIMEOUT = 15000;
function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("timeout")), ms);
  });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

async function readAchievements(appid: number): Promise<AchievementSummary | null | undefined> {
  try {
    const res: any = await withTimeout(
      SteamClient.Apps.GetMyAchievementsForApp(String(appid)),
      READ_TIMEOUT,
    );
    const list: any[] = res?.data?.rgAchievements ?? [];
    if (!list.length) {
      achCache.set(appid, null);
      saveCount(appid, 0, 0);
      return null;
    }
    const all: Achievement[] = list.map((a) => {
      const min = Number(a.flMinProgress) || 0;
      const max = Number(a.flMaxProgress) || 0;
      const cur = Number(a.flCurrentProgress) || 0;
      const hidden = !!a.bHidden && !a.bAchieved;
      return {
        id: String(a.strID),
        name: hidden ? t.hiddenAchievement : String(a.strName ?? ""),
        description: hidden ? t.hiddenAchievementDesc : String(a.strDescription ?? ""),
        image: String(a.strImage ?? ""),
        achieved: !!a.bAchieved,
        hidden,
        globalPercent: Number(a.flAchieved) || 0,
        unlockedAt: a.bAchieved ? Number(a.rtUnlocked) || 0 : 0,
        progress:
          max > min
            ? Math.min(1, Math.max(0, (cur - min) / (max - min)))
            : null,
      };
    });
    const pending = all.filter((a) => !a.achieved);
    // Next = visible ones with partial progress first (closest to done), then the most common among players.
    // Hidden ones last: "Logro oculto" tells the player nothing about what to do next.
    pending.sort((a, b) => {
      if (a.hidden !== b.hidden) return a.hidden ? 1 : -1;
      const pa = a.progress ?? -1;
      const pb = b.progress ?? -1;
      if (pa > 0 || pb > 0) return pb - pa;
      return b.globalPercent - a.globalPercent;
    });
    const rarest = all
      .filter((a) => a.achieved && a.globalPercent > 0)
      .reduce<Achievement | null>((r, a) => (!r || a.globalPercent < r.globalPercent ? a : r), null);
    const recent = all
      .filter((a) => a.achieved && a.unlockedAt > 0)
      .reduce<Achievement | null>((r, a) => (!r || a.unlockedAt > r.unlockedAt ? a : r), null);
    const summary = {
      total: all.length,
      achieved: all.length - pending.length,
      next: pending.slice(0, 1),
      rarest,
      recent,
      rated: all.some((a) => a.globalPercent > 0),
    };
    achCache.set(appid, summary);
    saveCount(appid, summary.achieved, summary.total);
    return summary;
  } catch {
    return undefined;
  }
}

// A game just started. Steam's own Play button moves Steam's window to its empty "game running"
// page; a game started by a plugin (Tender's Play button, Vistazo's home) relies on Steam making that
// move by itself, and sometimes it never does. Steam's window then stays on the game's page, hidden
// behind the game, and the volume bar or a notification shows that whole page over the game.
// Make the move the Play button makes, once Steam lists the game as running: on that page with no
// game running, Steam goes straight back.
declare const SteamUIStore: any;
export const runningAppIds = (): Set<number> =>
  safe(() => new Set<number>(SteamUIStore.RunningApps.map((a: any) => Number(a.appid))), new Set<number>());

const awaited = new Set<number>(); // Steam may announce one launch more than once: one wait per game
function showRunningGame(appid: number): void {
  if (awaited.has(appid)) return;
  awaited.add(appid);
  let tries = 40;
  const check = () => {
    if (isUnloaded() || tries-- <= 0) return void awaited.delete(appid);
    if (!runningAppIds().has(appid)) return void setTimeout(check, 250);
    awaited.delete(appid);
    safe(() => SteamUIStore.NavigateToRunningApp(), undefined);
  };
  check();
}

// Games starting and closing. A closed game may have new achievements, which Steam writes a moment
// after exit.
export function watchGames(): () => void {
  const reg = safe(
    () =>
      SteamClient.GameSessions.RegisterForAppLifetimeNotifications((n: any) => {
        if (!n?.unAppID) return;
        if (n.bRunning) {
          showRunningGame(n.unAppID);
          return;
        }
        achCache.delete(n.unAppID);
        setTimeout(() => loadCount(n.unAppID, true), 5000);
      }),
    null as any,
  );
  return () => safe(() => reg?.unregister(), undefined);
}
