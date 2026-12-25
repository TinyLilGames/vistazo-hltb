import { fetchNoCors } from "@decky/api";
import { safe } from "../safe";

// The wishlist games on sale, for the store tab. The requests go through Decky's fetchNoCors, which
// reaches the store from the interface itself. The approach (the wishlist service, then prices in
// chunks, then names for the few shown) is adapted from Game Glance by Michael Palma (MIT).

export interface Deal {
  appid: number;
  name: string;
  percent: number;
  price: string;
}
export interface DealsState {
  status: "loading" | "ready" | "error";
  deals: Deal[];
  count: number; // games on the wishlist, on sale or not
  reason?: string; // why it failed, when it did
}

const NAME_BATCH = 10; // names are looked up one game at a time, this many at once
const NAMES = "vistazo:deal-names"; // names found so far: a game's name does not change, so it is asked once
const CHUNK = 100; // apps per price request
const MAX_CHUNKS = 10;
const TIMEOUT_MS = 10000;
const FRESH_MS = 5 * 60 * 1000; // a check newer than this is not repeated
const SAVED = "vistazo:deals"; // the last good answer, kept across restarts

const LOADING: DealsState = { status: "loading", deals: [], count: 0 };
// The last good answer, from this session or the one before: the store tab shows it at once, and a
// new check only replaces it when that one succeeds.
let last: { at: number; state: DealsState } | null = safe(() => {
  const v = JSON.parse(localStorage.getItem(SAVED) ?? "null");
  return v && v.state?.status === "ready" && Array.isArray(v.state.deals) ? { at: Number(v.at) || 0, state: v.state } : null;
}, null);
let pending: Promise<DealsState> | null = null;
const names: Record<number, string> = safe(() => JSON.parse(localStorage.getItem(NAMES) ?? "{}") ?? {}, {});

// The signed-in user's 64-bit Steam id.
const steamId = (): string | null =>
  safe(() => {
    const id = (window as any).App?.m_CurrentUser?.strSteamID;
    return typeof id === "string" && /^\d+$/.test(id) ? id : null;
  }, null);

async function getJson(url: string): Promise<any> {
  const timeout = new Promise<never>((_, no) => setTimeout(() => no(new Error("timeout")), TIMEOUT_MS));
  const res = await Promise.race([fetchNoCors(url), timeout]);
  if (res.status !== 200) throw new Error(`http ${res.status}`);
  return Promise.race([res.json(), timeout]);
}

async function lookup(id: string): Promise<DealsState> {
  const raw = await getJson(
    `https://api.steampowered.com/IWishlistService/GetWishlist/v1/?steamid=${encodeURIComponent(id)}`,
  );
  const items: any[] = raw?.response?.items;
  if (!Array.isArray(items)) throw new Error("no wishlist in the answer");
  const ids = items.map((i) => Number(i?.appid)).filter((n) => Number.isInteger(n) && n > 0);
  if (!ids.length) return { status: "ready", deals: [], count: 0 };

  // Steam answers a multi-app request only for the price filter, so price them all (the requests go out
  // together), then name the ones on sale that have no name saved yet.
  const found: { appid: number; percent: number; price: string }[] = [];
  const starts: number[] = [];
  for (let i = 0; i < ids.length && starts.length < MAX_CHUNKS; i += CHUNK) starts.push(i);
  const results = await Promise.allSettled(
    starts.map((i) =>
      getJson(`https://store.steampowered.com/api/appdetails?appids=${ids.slice(i, i + CHUNK).join(",")}&filters=price_overview`),
    ),
  );
  let failed = 0;
  for (const r of results) {
    if (r.status === "rejected") {
      failed++;
      continue;
    }
    for (const [key, entry] of Object.entries<any>(r.value ?? {})) {
      const p = entry?.success === true && entry.data && !Array.isArray(entry.data) ? entry.data.price_overview : null;
      if (p && Number(p.discount_percent) > 0)
        found.push({ appid: Number(key), percent: Number(p.discount_percent), price: String(p.final_formatted ?? "") });
    }
  }
  if (failed === starts.length) throw new Error("prices unavailable");

  // Every wishlist game on sale, the deepest discount first.
  const top = found.sort((a, b) => b.percent - a.percent);
  const unnamed = top.filter((d) => !names[d.appid]);
  for (let i = 0; i < unnamed.length; i += NAME_BATCH) {
    await Promise.all(
      unnamed.slice(i, i + NAME_BATCH).map(async (d) => {
        try {
          const info = await getJson(`https://store.steampowered.com/api/appdetails?appids=${d.appid}&filters=basic`);
          const name = info?.[String(d.appid)]?.data?.name;
          if (typeof name === "string" && name) names[d.appid] = name;
        } catch {
          /* left without a name: it is left out this time and asked again the next */
        }
      }),
    );
  }
  if (unnamed.length) safe(() => localStorage.setItem(NAMES, JSON.stringify(names)), undefined);
  const named: (Deal | null)[] = top.map((d) => (names[d.appid] ? { ...d, name: names[d.appid] } : null));
  return { status: "ready", deals: named.filter((d): d is Deal => d !== null), count: ids.length };
}

// What is known now: the last good answer, however old, otherwise "loading".
export const dealsNow = (): DealsState => last?.state ?? LOADING;

// Checks the store (not again within a few minutes) and answers with the newest good list. A check that
// fails keeps the list already there; only with none to show does the failure reach the screen.
export function loadDeals(): Promise<DealsState> {
  if (last && Date.now() - last.at < FRESH_MS) return Promise.resolve(last.state);
  const id = steamId();
  if (!id) return Promise.resolve(last?.state ?? { ...LOADING, status: "error", reason: "no Steam account found" });
  pending ??= lookup(id)
    .then((state) => {
      last = { at: Date.now(), state };
      safe(() => localStorage.setItem(SAVED, JSON.stringify(last)), undefined);
      return state;
    })
    .catch((e): DealsState => last?.state ?? { ...LOADING, status: "error", reason: String(e?.message ?? e).slice(0, 60) })
    .finally(() => (pending = null));
  return pending;
}
