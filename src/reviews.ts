import { fetchNoCors } from "@decky/api";
import { useEffect, useState } from "react";
import { lang } from "./i18n";

// Steam's review summary for a game ("Very Positive", the share of positive reviews, how many there are),
// from the store's public reviews endpoint. Kept an hour between looks.
export interface Reviews {
  label: string; // Steam's own description, in the user's language
  percent: number; // 0-100, share of positive reviews
  total: number;
}
const TTL = 60 * 60_000;
const cache = new Map<number, { at: number; value: Reviews | null }>();
export const clearReviewCache = () => cache.clear();

export async function fetchReviews(appid: number): Promise<Reviews | null> {
  const hit = cache.get(appid);
  if (hit && Date.now() - hit.at < TTL) return hit.value;
  try {
    const l = lang === "es" ? "spanish" : "english";
    const r = await fetchNoCors(
      `https://store.steampowered.com/appreviews/${appid}?json=1&language=all&purchase_type=all&num_per_page=0&l=${l}`,
      { method: "GET", headers: { Accept: "application/json" } },
    );
    const q = JSON.parse(await r.text())?.query_summary;
    const total = Number(q?.total_reviews) || 0;
    const value: Reviews | null =
      total > 0 && q?.review_score_desc
        ? { label: String(q.review_score_desc), percent: Math.round((100 * (Number(q.total_positive) || 0)) / total), total }
        : null;
    cache.set(appid, { at: Date.now(), value });
    return value;
  } catch (e) {
    console.error("Vistazo/reviews", e);
    return null;
  }
}

// undefined while it loads; null when Steam has no reviews for the game.
export function useReviews(appid: number, enabled: boolean): Reviews | null | undefined {
  const [v, set] = useState<Reviews | null | undefined>(() => cache.get(appid)?.value);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    set(cache.get(appid)?.value);
    fetchReviews(appid).then((r) => alive && set(r));
    return () => {
      alive = false;
    };
  }, [appid, enabled]);
  return v;
}

// Steam's own colours for the verdicts: positive, mixed, negative.
export const reviewColor = (percent: number) => (percent >= 70 ? "#66C0F4" : percent >= 40 ? "#B9A074" : "#A34C25");
