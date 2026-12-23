import { useEffect, useState } from "react";
import { allAddons } from "./addons";
import { safe } from "./safe";
import { settings } from "./settings";

// "Play on GeForce NOW" as the way a game starts from the home screen. A game follows the setting for
// all games (settings), unless it was given its own choice in the Y menu. The launch itself is the
// add-on's own "play" action for that game, so nothing here knows how GeForce NOW is started; with no
// such action (add-on missing, game not carried) the game starts through Steam as always.
const KEY = "vistazo:gfn-games"; // appid -> true (cloud) or false (Steam), only the ones chosen
let chosen: Record<string, boolean> = safe(() => JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {}, {});
const listeners = new Set<() => void>();

const gfn = () => allAddons().find((a) => a.id === "geforcenow");

// Whether this game starts in the cloud: its own choice, else the setting for all games.
export const wantsCloud = (appid: number): boolean =>
  settings().geforceNow && !!gfn() && (chosen[appid] ?? settings().gfnPlay);

// The Y menu's choice for one game; null puts it back to following the setting.
export function setCloudGame(appid: number, on: boolean | null) {
  chosen = { ...chosen };
  if (on === null) delete chosen[appid];
  else chosen[appid] = on;
  safe(() => localStorage.setItem(KEY, JSON.stringify(chosen)), undefined);
  listeners.forEach((fn) => fn());
}

// Re-renders when a choice changes.
export function useCloudPlay(): number {
  const [n, set] = useState(0);
  useEffect(() => {
    const fn = () => set((x) => x + 1);
    listeners.add(fn);
    return () => void listeners.delete(fn);
  }, []);
  return n;
}

// Starts the game through the add-on. false: it has nothing to start it with, so the caller uses Steam.
export async function playInCloud(appid: number): Promise<boolean> {
  try {
    const list = (await gfn()?.actions?.(appid)) ?? [];
    const play = list.find((a) => /play|geforce|gfn|cloud/i.test(`${a.id} ${a.label}`) && typeof a.run === "function");
    if (!play) return false;
    await play.run();
    return true;
  } catch (e) {
    console.warn("[Vistazo] GeForce NOW play", e);
    return false;
  }
}
