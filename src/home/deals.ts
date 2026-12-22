import { callable } from "@decky/api";
import { safe } from "../safe";
declare const friendStore: any;

// A wishlist game that is on sale: its discount and its price now.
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

const lookup = callable<[string], DealsState>("wishlist_deals");
const LOADING: DealsState = { status: "loading", deals: [], count: 0 };
const KEEP_MS = 30 * 60 * 1000; // the backend keeps them as long

let last: { at: number; state: DealsState } | null = null;
let pending: Promise<DealsState> | null = null;

// The signed-in user's 64-bit Steam id.
const steamId = (): string | null =>
  safe(
    () =>
      (window as any).App?.m_CurrentUser?.strSteamID ??
      friendStore.self?.persona?.m_steamid?.ConvertTo64BitString?.() ??
      null,
    null,
  );

// What is known now: the last answer while it is fresh, otherwise "loading".
export const dealsNow = (): DealsState => (last && Date.now() - last.at < KEEP_MS ? last.state : LOADING);

export function loadDeals(): Promise<DealsState> {
  if (last && Date.now() - last.at < KEEP_MS) return Promise.resolve(last.state);
  // Without an id from the UI the backend reads Steam's own login file.
  pending ??= lookup(steamId() ?? "")
    .then((r) => {
      const state: DealsState = r?.status === "ready" ? r : { ...LOADING, status: "error", reason: r?.reason };
      if (state.status === "ready") last = { at: Date.now(), state };
      return state;
    })
    .catch((e) => ({ ...LOADING, status: "error", reason: String(e?.message ?? e).slice(0, 80) }) as DealsState)
    .finally(() => (pending = null));
  return pending;
}
