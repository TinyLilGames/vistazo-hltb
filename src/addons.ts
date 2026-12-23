import { useEffect, useState } from "react";
import type { ComponentType } from "react";

// Vistazo is the look; what it knows about games that are not Steam's comes from add-ons: other
// Decky plugins, installed only by those who want them (GeForce NOW). An add-on
// brings no screens of its own into Vistazo's pages: it hands over facts and things to do, and
// Vistazo draws them like everything else. This file is the whole contract between the two.
//
// An add-on waits for `window.Vistazo` (Vistazo may load after it, and loads again on every
// update: it announces itself with a "vistazo:ready" event on the window), checks
// `Vistazo.contract >= its own`, and calls `Vistazo.register(addon)`. The call returns the
// function that takes it out again, for when the add-on unloads.
export const CONTRACT = 1;

// A shelf an add-on brings to the home: Steam entries it made, under its own name.
export interface AddonShelf {
  id: string;
  label: string;
  apps: number[];
}

// Something to do with a game, shown as a quiet button on its page.
export interface AddonAction {
  id: string;
  label: string;
  // A mark to show instead of the words where room is short (beside the play button): one SVG
  // path for a 24x24 box, and the colour it is drawn in ("#76b900"). The label still names it.
  icon?: { path: string; tone?: string };
  run(): void | Promise<void>;
}

// A player's achievements in one game, by its RetroAchievements number.
export interface AddonProgress {
  ok: boolean;
  why?: string;
  changed?: boolean;
  earned?: number;
  hardcore?: number;
  total?: number;
  ids?: string[];
  hardcore_ids?: string[];
}

export interface Addon {
  id: string; // short and fixed: "geforcenow"
  name: string;
  contract: number; // the contract it was written for
  // Whether this non-Steam entry is the add-on's.
  owns?(appid: number): boolean;
  // Its entries in Steam, for the home.
  shelf?(): number[];
  // Shelves of its own on the home (cloud games): the player turns each on in the settings.
  shelves?(): AddonShelf[];
  // Things to do on a game's page: a Steam game's ("play on GeForce NOW").
  actions?(appid: number): Promise<AddonAction[]>;
  // Its own section in Vistazo's settings (plain Decky rows).
  Settings?: ComponentType;
}

export interface VistazoApi {
  contract: number;
  register(addon: Addon): () => void;
  changed(): void; // an add-on's games changed: whatever shows them reads again
}

const addons = new Map<string, Addon>();
const watchers = new Set<() => void>();
const changed = () => watchers.forEach((fn) => fn());

export const allAddons = (): Addon[] => [...addons.values()];
// Re-renders whoever uses it when add-ons come, go or say their games changed.
export function useAddons(): number {
  const [round, set] = useState(0);
  useEffect(() => {
    const fn = () => set((n) => n + 1);
    watchers.add(fn);
    return () => {
      watchers.delete(fn);
    };
  }, []);
  return round;
}
// Puts the contract on the window; returns what takes it away when Vistazo unloads.
export function openAddons(): () => void {
  const api: VistazoApi = {
    contract: CONTRACT,
    register(addon) {
      // Only something that says who it is and was written for a contract Vistazo has.
      if (!addon || typeof addon.id !== "string" || !/^[a-z0-9-]{2,32}$/.test(addon.id)) return () => undefined;
      if (typeof addon.contract !== "number" || addon.contract > CONTRACT) {
        console.warn(`[Vistazo] add-on ${addon.id} needs a newer Vistazo`);
        return () => undefined;
      }
      addons.set(addon.id, addon);
      changed();
      return () => {
        if (addons.get(addon.id) === addon) {
          addons.delete(addon.id);
          changed();
        }
      };
    },
    changed,
  };
  (window as any).Vistazo = api;
  window.dispatchEvent(new Event("vistazo:ready"));
  return () => {
    if ((window as any).Vistazo === api) delete (window as any).Vistazo;
    addons.clear();
    changed();
  };
}
