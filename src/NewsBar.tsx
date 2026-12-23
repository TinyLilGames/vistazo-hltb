import { Focusable, Navigation } from "@decky/ui";
import { useEffect, useState } from "react";
import { t } from "./i18n";
import { cachedNews, loadNews, newsUrl, type NewsPost } from "./news";
import { safe } from "./safe";

// A bar across the bottom of the game page: the latest posts from the game's developers. A opens one.
export function NewsBar({ appid, hub }: { appid: number; hub?: object }) {
  const [posts, setPosts] = useState<NewsPost[]>(() => cachedNews(appid) ?? []);
  useEffect(() => {
    let live = true;
    setPosts(cachedNews(appid) ?? []);
    loadNews(appid).then((p) => live && setPosts(p));
    return () => {
      live = false;
    };
  }, [appid]);
  if (!posts.length) return null;
  return (
    <Focusable className="vz-news" flow-children="row" {...hub}>
      <span className="vz-news-cap">{t.newsLabel}</span>
      {posts.map((p) => (
        <Focusable
          key={p.gid}
          className="vz-news-item"
          noFocusRing
          onActivate={() => safe(() => Navigation.NavigateToSteamWeb(newsUrl(appid, p.gid)), undefined)}
          onOKActionDescription={t.newsRead}
        >
          <span className="vz-news-date">{t.newsAgo(Math.max(0, Math.floor((Date.now() / 1000 - p.date) / 86400)))}</span>
          <span className="vz-news-title">{p.title}</span>
        </Focusable>
      ))}
    </Focusable>
  );
}
