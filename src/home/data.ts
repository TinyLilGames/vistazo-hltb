import { safe } from "../safe";
import { allAddons } from "../addons";
import { playInCloud, wantsCloud } from "../gfnPlay";
import { locale, t } from "../i18n";
import { savedCount } from "../data";
declare const appAchievementProgressCache: any;
declare const collectionStore: any;
declare const appStore: any;
declare const friendStore: any;
declare const SteamClient: any;
declare const LocalizationManager: any;

export interface Game {
  appid: number;
  name: string;
  steam: boolean; // false: a non-Steam shortcut
  platform: string | null;
  minutes: number;
  lastPlayed: number; // unix seconds, 0 = never
}

// A shelf is "installed" or one of the user's Steam collections, by its id. The settings say which
// ones show, in this order. "library" and "store" come after them, each with its own switch: not
// collections but tabs that open Steam's library or store, with a few games to pick from.
export type ShelfId = string;
export interface Shelf {
  id: ShelfId;
  label: string;
  link?: boolean;
}
export const isLink = (id: ShelfId) => id === "library" || id === "store";

// The GeForce NOW add-on's shelves (its games, as entries in Steam), each under an id that cannot be
// taken for a Steam collection's. None while the add-on is off or not installed.
const addonShelves = (): { id: string; label: string; apps: number[] }[] =>
  allAddons().flatMap((a) => {
    try {
      return (a.shelves?.() ?? [])
        .filter((s) => s && /^[a-z0-9-]{2,32}$/.test(String(s.id)) && typeof s.label === "string" && Array.isArray(s.apps))
        .map((s) => ({ id: `addon:${a.id}:${s.id}`, label: s.label.slice(0, 30), apps: s.apps.map(Number).filter((n) => n > 0) }));
    } catch {
      return [];
    }
  });

const isRomm = (c: any) => /^RomM:/.test(String(c?.displayName ?? ""));

// Read from this Deck's own Steam collections every time, so each person sees theirs.
export function availableShelves(): Shelf[] {
  const collections: any[] = safe(() => collectionStore.userCollections, []);
  const out: Shelf[] = [{ id: "installed", label: t.installed }];
  // Shelves the add-on brings, while they have something on them.
  for (const s of addonShelves()) if (s.apps.length) out.push({ id: s.id, label: s.label });
  // Favourites and collections the user made (or a tool such as Steam ROM Manager made for them);
  // Steam's built-in ones (installed, soundtracks, uncategorised…) and Tender's RomM ones are left out.
  for (const c of collections) {
    const id = String(c?.id ?? "");
    if ((id === "favorite" || /^(uc|srm)-/.test(id)) && !isRomm(c))
      out.push({ id, label: String(c.displayName ?? id) });
  }
  return out;
}

// The shelves the home shows: the chosen ones (never none, so L1/R1 and the row always have games to
// stand on), then the library and the store tabs when they are on.
export function activeShelves(
  enabled: string[],
  tabs: { shelfLibrary: boolean; shelfStore: boolean; shelfPlatinum: boolean },
): Shelf[] {
  const all = availableShelves();
  const on = all.filter((s) => enabled.includes(s.id));
  const out = on.length ? on : all.slice(0, 1);
  if (tabs.shelfPlatinum) out.push({ id: "platinum", label: t.platinumShelf });
  if (tabs.shelfLibrary) out.push({ id: "library", label: t.libraryShelf, link: true });
  if (tabs.shelfStore) out.push({ id: "store", label: t.storeShelf, link: true });
  return out;
}

const toGame = (
  o: any,
  steam: boolean,
  platform: string | null = null,
): Game => ({
  appid: o.appid,
  name: String(o.display_name ?? ""),
  steam,
  platform,
  minutes: Math.round(Number(o.minutes_playtime_forever ?? 0) || 0),
  lastPlayed: Math.floor(Number(o.rt_last_time_played ?? 0) || 0),
});

const byRecent = (a: Game, b: Game) =>
  b.lastPlayed - a.lastPlayed || a.name.localeCompare(b.name, locale);

// The row shows the most recent games; the rest are one press away in the full library. A cover is
// a node in Steam's navigation tree and an image to decode, so a library of hundreds stays light.
const SHELF_MAX = 60;

const isSteamApp = (o: any) => o.app_type === 1 && !o.BIsShortcut?.();

export function loadShelf(id: ShelfId): Game[] {
  portraits.clear(); // custom art may have changed since the last read
  return readShelf(id).slice(0, SHELF_MAX);
}

// What to play next, from the whole library: installed games first, then the ones started and not
// far in, then the ones never opened, favouring what was played lately. Steam offers no such list,
// so this is worked out from the playtimes and dates the client already has.
const RECOMMENDED = 8
const MAX_INSTALLED = 5;
function playNext(): Game[] {
  const now = Date.now() / 1000;
  const installed = new Set<number>(
    (collectionStore.localGamesCollection?.allApps ?? []).map((o: any) => o.appid),
  );
  const score = (g: Game) => {
    let n = 0;
    if (g.minutes === 0) n += 35;
    else if (g.minutes <= 600) n += 45;
    else if (g.minutes <= 3000) n += 15;
    else n -= 20;
    const days = (now - g.lastPlayed) / 86400;
    if (g.lastPlayed && days <= 45) n += 20;
    else if (g.lastPlayed && days <= 180) n += 10;
    return n;
  };
  // The whole library, best first. Installed games make up at most 5 of the 8, so what you haven't
  // installed gets a place too; if there aren't enough of those, installed ones fill the rest.
  // Only games released in the last 5 years, so old ones don't come up. (If Steam gives no release
  // dates at all, the filter is skipped rather than leaving the shelf empty.)
  const apps = (collectionStore.allGamesCollection?.allApps ?? []).filter(
    (o: any) => isSteamApp(o) && !collectionStore.BIsHidden?.(o),
  );
  const released = (o: any): number => Number(o.rt_original_release_date || o.rt_steam_release_date || 0);
  const since = now - 5 * 365.25 * 86400;
  const recent = apps.some(released) ? apps.filter((o: any) => released(o) >= since) : apps;
  const ranked = recent
    .map((o: any) => toGame(o, true))
    .sort((a: Game, b: Game) => score(b) - score(a) || byRecent(a, b));
  const pick: Game[] = [];
  let have = 0;
  for (const g of ranked) {
    if (pick.length >= RECOMMENDED) break;
    if (installed.has(g.appid)) {
      if (have >= MAX_INSTALLED) continue;
      have++;
    }
    pick.push(g);
  }
  for (const g of ranked) if (pick.length < RECOMMENDED && !pick.includes(g)) pick.push(g);
  return pick;
}

// Every game whose achievements are all earned. Steam keeps the progress of the games it has read
// (the same cache the sets come from); what it has not read yet comes from the counts saved here, which
// the home fills in from the whole library while the shelf is on.
export function isPlatinum(appid: number): boolean {
  const p = safe(() => appAchievementProgressCache.m_achievementProgress?.mapCache?.get(appid), undefined);
  const total = Number(p?.total) || 0;
  if (total > 0 && (p?.all_unlocked === true || (Number(p?.unlocked) || 0) >= total)) return true;
  const c = savedCount(appid);
  return !!c && c.total > 0 && c.achieved >= c.total;
}
export const libraryApps = (): any[] =>
  (collectionStore.allGamesCollection?.allApps ?? []).filter((o: any) => isSteamApp(o) && !collectionStore.BIsHidden?.(o));
function platinumGames(): Game[] {
  return libraryApps()
    .filter((o: any) => isPlatinum(o.appid))
    .map((o: any) => toGame(o, true))
    .sort(byRecent);
}

function readShelf(id: ShelfId): Game[] {
  try {
    if (id === "library") return playNext();
    if (id === "store") return [];
    if (id === "platinum") return platinumGames();
    if (id === "installed") {
      return (collectionStore.localGamesCollection?.allApps ?? [])
        .filter(isSteamApp)
        .map((o: any) => toGame(o, true))
        .sort(byRecent);
    }
    if (id.startsWith("addon:")) {
      const shelf = addonShelves().find((s) => s.id === id);
      return (shelf?.apps ?? [])
        .map((appid) => overview(appid))
        .filter(Boolean)
        .map((o: any) => toGame(o, false))
        .sort(byRecent);
    }
    const c = (collectionStore.userCollections ?? []).find((x: any) => x.id === id);
    return (c?.allApps ?? []).map((o: any) => toGame(o, isSteamApp(o))).sort(byRecent);
  } catch {
    return [];
  }
}

// Images: the user's own custom art first, then Steam's cache, then the CDN.
const overview = (appid: number): any => safe(() => appStore.GetAppOverviewByAppID(appid), null);
const custom = (kind: string, o: any): string[] => safe(() => appStore[kind](o), []);
export const cdn = (id: number, file: string) =>
  `https://shared.steamstatic.com/store_item_assets/steam/apps/${id}/${file}`;

// Kept per game until the shelf is read again: the same list (same identity) on every render, so a
// cover that hasn't changed isn't drawn again.
const portraits = new Map<number, string[]>();
export function portraitUrls(g: Game): string[] {
  let list = portraits.get(g.appid);
  if (!list) {
    const o = overview(g.appid);
    list = [...custom("GetCustomVerticalCapsuleURLs", o)];
    if (g.steam) {
      list.push(...safe(() => appStore.GetCachedVerticalCapsuleURL(o), []));
      list.push(cdn(g.appid, "library_600x900.jpg"));
    }
    portraits.set(g.appid, list);
  }
  return list;
}

function steamArt(g: Game, kind: string, file: string): string[] {
  const list = [...custom(kind, overview(g.appid))];
  if (g.steam)
    list.push(`/assets/${g.appid}/${file}`, `/assets/${g.appid}_${file}`, cdn(g.appid, file));
  return list;
}

export const heroUrls = (g: Game) => steamArt(g, "GetCustomHeroImageURLs", "library_hero.jpg");
export const logoUrls = (g: Game) => steamArt(g, "GetCustomLogoImageURLs", "logo.png");

export function launch(g: Game) {
  // A game set to start on GeForce NOW does, when the add-on has a way to; otherwise Steam starts it.
  if (g.steam && wantsCloud(g.appid)) {
    void playInCloud(g.appid).then((ok) => !ok && steamLaunch(g));
    return;
  }
  steamLaunch(g);
}
function steamLaunch(g: Game) {
  try {
    SteamClient.Apps.RunGame(String(g.appid), "", -1, 100);
  } catch (e) {
    console.error("[Vistazo] launch", e);
  }
}

// ---------- Friends and own status ----------

export interface StatusOption {
  id: string;
  label: string;
  tone: string; // colour of the solid status dot
}

let translated = true; // false once a label had to fall back to our own text
const loc = (token: string, fallback: string) => {
  const s = safe(() => LocalizationManager.LocalizeString(token), "");
  if (typeof s === "string" && s && !s.startsWith("#")) return s;
  translated = false;
  return fallback;
};

// Kept once built: the labels come from Steam's translations, which don't change while it runs.
// Not kept while Steam's translations aren't ready yet, so its own labels show as soon as they are.
let options: StatusOption[] | null = null;
export function statusOptions(): StatusOption[] {
  if (options) return options;
  translated = true;
  const list: StatusOption[] = [
    {
      id: "online",
      label: loc("#PersonaStateOnline", t.online),
      tone: "#5fc97e", // green, not lime: lime only marks focus and selection
    },
    { id: "away", label: loc("#PersonaStateAway", t.away), tone: "#f2c94c" },
    { id: "dnd", label: t.doNotDisturb, tone: "#ff6b5b" },
    {
      id: "invisible",
      label: loc("#PersonaStateInvisible", t.invisible),
      tone: "#8a8a8a",
    },
    {
      id: "offline",
      label: loc("#PersonaStateOffline", t.offline),
      tone: "#3d3d3d",
    },
  ];
  if (translated) options = list;
  return list;
}

const STATE_OF: Record<string, number> = {
  online: 1,
  away: 3,
  invisible: 7,
  offline: 0,
};

const ui = (): any => safe(() => friendStore.m_FriendsUIFriendStore, null);

export function currentStatus(): string {
  const f = ui();
  if (!f) return "offline";
  if (safe(() => f.GetUserDoNotDisturb(), false)) return "dnd";
  const s = safe(() => Number(f.m_eUserPersonaState ?? f.self?.persona?.m_ePersonaState ?? 0), 0);
  if (s === 7) return "invisible";
  if (s === 0) return "offline";
  if (s === 3 || s === 4) return "away";
  return "online";
}

export function setStatus(id: string) {
  const f = ui();
  if (!f || typeof f.SetUserPersonaState !== "function") return;
  try {
    if (id === "dnd") {
      if (Number(f.m_eUserPersonaState) !== 1) f.SetUserPersonaState(1);
      f.SetUserDoNotDisturb?.(true);
      return;
    }
    if (f.GetUserDoNotDisturb?.()) f.SetUserDoNotDisturb?.(false);
    f.SetUserPersonaState(STATE_OF[id] ?? 1);
  } catch (e) {
    console.error("[Vistazo] status", e);
  }
}

export const onlineFriends = () => safe(() => Number(ui().GetOnlineFriendCount()) || 0, 0);
