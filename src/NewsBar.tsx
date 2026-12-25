import { Focusable, Navigation } from "@decky/ui";
import { useEffect, useState } from "react";
import { t } from "./i18n";
import { cachedNews, loadNews, newsUrl, type News } from "./news";
import { safe } from "./safe";

// A bar across the bottom of the game page: the latest posts from the game's developers, or, when they
// have been quiet, the latest articles about the game from outside sites. A opens one.
export function NewsBar({ appid, hub }: { appid: number; hub?: object }) {
  const [news, setNews] = useState<News | undefined>(() => cachedNews(appid));
  useEffect(() => {
    let live = true;
    setNews(cachedNews(appid));
    loadNews(appid).then((n) => live && setNews(n));
    return () => {
      live = false;
    };
  }, [appid]);
  if (!news?.posts.length) return null;
  return (
    <Focusable className="vz-news" flow-children="row" {...hub}>
      <span className="vz-news-cap">{news.kind === "press" ? t.newsPress : t.newsLabel}</span>
      {news.posts.map((p) => (
        <Focusable
          key={p.gid}
          className="vz-news-item"
          noFocusRing
          onActivate={() => safe(() => Navigation.NavigateToSteamWeb(p.url ?? newsUrl(appid, p.gid)), undefined)}
          onOKActionDescription={t.newsRead}
        >
          <span className="vz-news-date">{t.newsAgo(Math.max(0, Math.floor((Date.now() / 1000 - p.date) / 86400)))}</span>
          <span className="vz-news-title">{p.title}</span>
        </Focusable>
      ))}
    </Focusable>
  );
}
