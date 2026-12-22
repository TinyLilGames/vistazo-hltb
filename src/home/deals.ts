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

const NAME_BATCH = 5; // names are looked up one game at a time, a few at once
const CHUNK = 100; // apps per price request
const MAX_CHUNKS = 10;
const TIMEOUT_MS = 10000;
const KEEP_MS = 30 * 60 * 1000;

const LOADING: DealsState = { status: "loading", deals: [], count: 0 };
let last: { at: number; state: DealsState } | null = null;
let pending: Promise<DealsState> | null = null;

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

  // Steam answers a multi-app request only for the price filter, so price them all, then name a few.
  const found: { appid: number; percent: number; price: string }[] = [];
  let failed = 0;
  let chunks = 0;
  for (let i = 0; i < ids.length && chunks < MAX_CHUNKS; i += CHUNK, chunks++) {
    try {
      const priced = await getJson(
        `https://store.steampowered.com/api/appdetails?appids=${ids.slice(i, i + CHUNK).join(",")}&filters=price_overview`,
      );
      for (const [key, entry] of Object.entries<any>(priced ?? {})) {
        const p = entry?.success === true && entry.data && !Array.isArray(entry.data) ? entry.data.price_overview : null;
        if (p && Number(p.discount_percent) > 0)
          found.push({ appid: Number(key), percent: Number(p.discount_percent), price: String(p.final_formatted ?? "") });
      }
    } catch {
      failed++;
    }
  }
  if (failed === chunks) throw new Error("prices unavailable");

  // Every wishlist game on sale, the deepest discount first.
  const top = found.sort((a, b) => b.percent - a.percent);
  const named: (Deal | null)[] = [];
  for (let i = 0; i < top.length; i += NAME_BATCH) {
    named.push(
      ...(await Promise.all(
        top.slice(i, i + NAME_BATCH).map(async (d) => {
          try {
            const info = await getJson(`https://store.steampowered.com/api/appdetails?appids=${d.appid}&filters=basic`);
            const name = info?.[String(d.appid)]?.data?.name;
            return typeof name === "string" && name ? { ...d, name } : null;
          } catch {
            return null;
          }
        }),
      )),
    );
  }
  return { status: "ready", deals: named.filter((d): d is Deal => d !== null), count: ids.length };
}

// What is known now: the last answer while it is fresh, otherwise "loading".
export const dealsNow = (): DealsState => (last && Date.now() - last.at < KEEP_MS ? last.state : LOADING);

export function loadDeals(): Promise<DealsState> {
  if (last && Date.now() - last.at < KEEP_MS) return Promise.resolve(last.state);
  const id = steamId();
  if (!id) return Promise.resolve({ ...LOADING, status: "error", reason: "no Steam account found" });
  pending ??= lookup(id)
    .then((state) => {
      last = { at: Date.now(), state };
      return state;
    })
    .catch((e): DealsState => ({ ...LOADING, status: "error", reason: String(e?.message ?? e).slice(0, 60) }))
    .finally(() => (pending = null));
  return pending;
}
