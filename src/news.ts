import { fetchNoCors } from "@decky/api";

// The latest posts a game's developers made on Steam (patch notes, announcements), for the news bar;
// for a game whose developers have been quiet, the latest articles about it from outside sites.
// Steam's news service, asked from the interface with Decky's fetchNoCors like the wishlist deals.
export interface NewsPost {
  gid: string;
  title: string;
  date: number; // unix seconds
  url?: string; // an outside article's address; a developer post is opened from its id
}
export interface News {
  kind: "dev" | "press"; // who wrote them, for the bar's label
  posts: NewsPost[];
}
const NONE: News = { kind: "dev", posts: [] };

const COUNT = 3;
const MAX_AGE_DAYS = 180; // a game that has been quiet longer than this shows no bar
const KEEP_MS = 30 * 60 * 1000;
const PRESS_ASKED = 12; // outside articles come mixed with the developer's: ask for enough to find some
const cache = new Map<number, { at: number; news: News }>();
const pending = new Map<number, Promise<News>>();

export const cachedNews = (appid: number): News | undefined => {
  const c = cache.get(appid);
  return c && Date.now() - c.at < KEEP_MS ? c.news : undefined;
};

export const newsUrl = (appid: number, gid: string) => `https://store.steampowered.com/news/app/${appid}/view/${gid}`;

async function ask(appid: number, query: string): Promise<any[]> {
  const res = await fetchNoCors(`https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${appid}&maxlength=1&${query}`);
  if (res.status !== 200) throw new Error(`http ${res.status}`);
  return (await res.json())?.appnews?.newsitems ?? [];
}

const recent = (items: any[], keep: (i: any) => boolean): NewsPost[] => {
  const since = Date.now() / 1000 - MAX_AGE_DAYS * 86400;
  return items
    .filter(keep)
    .map((i) => ({
      gid: String(i?.gid ?? ""),
      title: String(i?.title ?? "").trim(),
      date: Number(i?.date) || 0,
      url: i?.is_external_url ? String(i?.url ?? "") : undefined,
    }))
    .filter((p) => p.gid && p.title && p.date >= since)
    .slice(0, COUNT);
};

// The developers' posts when there are recent ones; otherwise the outside articles about the game
// (the same service, without the filter to the developers' own feed). Never the two mixed.
async function fetchNews(appid: number): Promise<News> {
  const dev = recent(await ask(appid, `count=${COUNT}&feeds=steam_community_announcements`), () => true);
  if (dev.length) return { kind: "dev", posts: dev };
  const press = recent(
    await ask(appid, `count=${PRESS_ASKED}`),
    (i) => i?.feedname !== "steam_community_announcements" && i?.is_external_url === true && /^https?:\/\//.test(String(i?.url ?? "")),
  );
  return press.length ? { kind: "press", posts: press } : NONE;
}

// Never rejects: a failed lookup is "no news", not cached so the next visit tries again.
export function loadNews(appid: number): Promise<News> {
  const hit = cachedNews(appid);
  if (hit) return Promise.resolve(hit);
  let p = pending.get(appid);
  if (!p) {
    p = fetchNews(appid)
      .then((news) => {
        cache.set(appid, { at: Date.now(), news });
        return news;
      })
      .catch(() => NONE)
      .finally(() => pending.delete(appid));
    pending.set(appid, p);
  }
  return p;
}
