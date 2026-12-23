import { fetchNoCors } from "@decky/api";
import { safe } from "./safe";

// A short description and the year, developer, genre and platform of a game Steam knows nothing about
// (an emulated game, a shortcut), from Wikipedia and Wikidata. Both are open and need no account.
// The text is Wikipedia's (CC BY-SA 4.0): the card says so. Found by the game's name, so it can miss.
export interface GameInfo {
  title: string;
  blurb: string;
  year: string;
  developer: string;
  genre: string;
  platform: string;
}

const KEY = "vistazo:game-info";
const FOUND_MS = 30 * 24 * 3600e3;
const MISSED_MS = 3 * 24 * 3600e3; // a game that was not found is looked for again after a few days
const TIMEOUT_MS = 10000;
let cache: Record<string, { at: number; info: GameInfo | null }> = safe(() => JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {}, {});
const running = new Map<string, Promise<GameInfo | null>>();

// "Chrono Trigger (USA).sfc" -> "Chrono Trigger": file endings and the (region) [tags] of a rom name.
export const cleanName = (raw: string): string =>
  raw
    .replace(/\.[a-z0-9]{2,4}$/i, "")
    .replace(/[([{][^)\]}]*[)\]}]/g, " ")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

async function getJson(url: string): Promise<any> {
  const timeout = new Promise<never>((_, no) => setTimeout(() => no(new Error("timeout")), TIMEOUT_MS));
  const res = await Promise.race([fetchNoCors(url), timeout]);
  if (res.status !== 200) throw new Error(`http ${res.status}`);
  return Promise.race([res.json(), timeout]);
}

const WIKI = "https://en.wikipedia.org/w/api.php?format=json&origin=*";
const DATA = "https://www.wikidata.org/w/api.php?format=json&origin=*";

// The best article for the name: one whose title is the name (maybe with "(video game)" after it) and
// whose text says it is a game.
function pick(pages: any[], name: string): any | null {
  const want = norm(name);
  const sorted = [...pages].sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
  return (
    sorted.find((p) => {
      const title = norm(String(p.title ?? "").replace(/\s*\([^)]*\)\s*$/, ""));
      return title === want && /game/i.test(String(p.extract ?? "") + String(p.title ?? ""));
    }) ?? null
  );
}

const claimIds = (claims: any, prop: string): string[] =>
  (claims?.[prop] ?? []).map((c: any) => c?.mainsnak?.datavalue?.value?.id).filter(Boolean);

async function lookup(name: string): Promise<GameInfo | null> {
  const found = await getJson(
    `${WIKI}&action=query&generator=search&gsrsearch=${encodeURIComponent(name + " video game")}&gsrlimit=5` +
      `&prop=extracts|pageprops&exintro=1&explaintext=1&exsentences=3&exlimit=5&ppprop=wikibase_item`,
  );
  const page = pick(Object.values(found?.query?.pages ?? {}), name);
  if (!page) return null;
  const blurb = String(page.extract ?? "").replace(/\s+/g, " ").trim();
  const info: GameInfo = { title: String(page.title), blurb, year: "", developer: "", genre: "", platform: "" };
  const qid = page.pageprops?.wikibase_item;
  if (qid && /^Q\d+$/.test(qid)) {
    const entity = await getJson(`${DATA}&action=wbgetentities&ids=${qid}&props=claims`);
    const claims = entity?.entities?.[qid]?.claims;
    const years = (claims?.P577 ?? [])
      .map((c: any) => /^\+(\d{4})/.exec(String(c?.mainsnak?.datavalue?.value?.time ?? ""))?.[1])
      .filter(Boolean)
      .map(Number);
    if (years.length) info.year = String(Math.min(...years));
    const dev = claimIds(claims, "P178").slice(0, 2);
    const genre = claimIds(claims, "P136").slice(0, 2);
    const plat = claimIds(claims, "P400").slice(0, 3);
    const ids = [...new Set([...dev, ...genre, ...plat])];
    if (ids.length) {
      const labels = await getJson(`${DATA}&action=wbgetentities&ids=${ids.join("|")}&props=labels&languages=en`);
      const label = (id: string) => String(labels?.entities?.[id]?.labels?.en?.value ?? "");
      info.developer = dev.map(label).filter(Boolean).join(", ");
      info.genre = genre.map(label).filter(Boolean).join(", ");
      info.platform = plat.map(label).filter(Boolean).join(", ");
    }
  }
  return info.blurb || info.year || info.developer ? info : null;
}

// From the saved answer when it is recent, otherwise from the web (once at a time per game).
export function getGameInfo(rawName: string): Promise<GameInfo | null> {
  const name = cleanName(rawName);
  if (name.length < 2) return Promise.resolve(null);
  const key = norm(name);
  const hit = cache[key];
  if (hit && Date.now() - hit.at < (hit.info ? FOUND_MS : MISSED_MS)) return Promise.resolve(hit.info);
  let p = running.get(key);
  if (!p) {
    p = lookup(name)
      .then((info) => {
        cache = { ...cache, [key]: { at: Date.now(), info } };
        safe(() => localStorage.setItem(KEY, JSON.stringify(cache)), undefined);
        return info;
      })
      .catch((e) => {
        console.warn("[Vistazo] game info", e); // not saved: it is tried again the next time
        return null;
      })
      .finally(() => running.delete(key));
    running.set(key, p);
  }
  return p;
}
