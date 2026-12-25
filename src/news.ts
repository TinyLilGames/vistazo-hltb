import { fetchNoCors } from "@decky/api";

// The latest posts a game's developers made on Steam (patch notes, announcements), for the news bar;
// for a game whose developers have been quiet, Steam's own latest news.
// Steam's news service, asked from the interface with Decky's fetchNoCors like the wishlist deals.
export interface NewsPost {
  gid: string;
  title: string;
  date: number; // unix seconds
  url?: string; // an outside article's address; a developer post is opened from its id
}
export interface News {
  kind: "dev" | "steam"; // who wrote them, for the bar's label
  appid: number; // the news page the posts are on: the game's, or Steam's own
  posts: NewsPost[];
}
const NONE: News = { kind: "dev", appid: 0, posts: [] };
const STEAM_NEWS = 593110; // "Steam News", where Valve posts about Steam itself

const COUNT = 3;
const MAX_AGE_DAYS = 180; // a game that has been quiet longer than this shows no bar
const KEEP_MS = 30 * 60 * 1000;
const cache = new Map<number, { at: number; news: News }>();
const pending = new Map<number, Promise<News>>();

export const cachedNews = (appid: number): News | undefined => {
  const c = cache.get(appid);
  return c && Date.now() - c.at < KEEP_MS ? c.news : undefined;
};

// The community page of a post: the store's news page stayed loading in Steam's web view.
export const newsUrl = (appid: number, gid: string) => `https://steamcommunity.com/games/${appid}/announcements/detail/${gid}`;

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

// The developers' posts when there are recent ones; otherwise Steam's own news, the same for every quiet
// game. Never the two mixed.
async function fetchNews(appid: number): Promise<News> {
  const dev = recent(await ask(appid, `count=${COUNT}&feeds=steam_community_announcements`), () => true);
  if (dev.length) return { kind: "dev", appid, posts: dev };
  const steam = recent(await ask(STEAM_NEWS, `count=${COUNT}&feeds=steam_community_announcements`), () => true);
  return steam.length ? { kind: "steam", appid: STEAM_NEWS, posts: steam } : NONE;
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
