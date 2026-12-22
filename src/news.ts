import { fetchNoCors } from "@decky/api";

// The latest posts a game's developers made on Steam (patch notes, announcements), for the news bar.
// Steam's news service, asked from the interface with Decky's fetchNoCors like the wishlist deals.
export interface NewsPost {
  gid: string;
  title: string;
  date: number; // unix seconds
}

const COUNT = 3;
const MAX_AGE_DAYS = 180; // a game that has been quiet longer than this shows no bar
const KEEP_MS = 30 * 60 * 1000;
const cache = new Map<number, { at: number; posts: NewsPost[] }>();
const pending = new Map<number, Promise<NewsPost[]>>();

export const cachedNews = (appid: number): NewsPost[] | undefined => {
  const c = cache.get(appid);
  return c && Date.now() - c.at < KEEP_MS ? c.posts : undefined;
};

export const newsUrl = (appid: number, gid: string) => `https://store.steampowered.com/news/app/${appid}/view/${gid}`;

async function fetchNews(appid: number): Promise<NewsPost[]> {
  const res = await fetchNoCors(
    `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${appid}&count=${COUNT}&maxlength=1&feeds=steam_community_announcements`,
  );
  if (res.status !== 200) throw new Error(`http ${res.status}`);
  const items: any[] = (await res.json())?.appnews?.newsitems ?? [];
  const since = Date.now() / 1000 - MAX_AGE_DAYS * 86400;
  return items
    .map((i) => ({ gid: String(i?.gid ?? ""), title: String(i?.title ?? "").trim(), date: Number(i?.date) || 0 }))
    .filter((p) => p.gid && p.title && p.date >= since)
    .slice(0, COUNT);
}

// Never rejects: a failed lookup is "no news", not cached so the next visit tries again.
export function loadNews(appid: number): Promise<NewsPost[]> {
  const hit = cachedNews(appid);
  if (hit) return Promise.resolve(hit);
  let p = pending.get(appid);
  if (!p) {
    p = fetchNews(appid)
      .then((posts) => {
        cache.set(appid, { at: Date.now(), posts });
        return posts;
      })
      .catch(() => [] as NewsPost[])
      .finally(() => pending.delete(appid));
    pending.set(appid, p);
  }
  return p;
}
