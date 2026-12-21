import { safe } from "./safe";
import { useEffect, useState } from "react";

// User choices, kept in the Steam UI's own local storage (survives restarts, stays on the device).
// The home screen, the game pages (Steam's and RomM's), the calm menu sounds and the daily look for
// a newer version are always on: they used to have switches, and older saved choices are ignored.
export interface Settings {
  aOpensPage: boolean; // home: A opens the game page and X plays (Steam games only)
  shelves: string[]; // home shelves on show, by id (see availableShelves)
  avatar: Avatar; // the shape of the player's picture in the top bar
  capsule: Capsule; // size of the covers on the home shelves
  menuRound: boolean; // round the corners of Steam's menus
  menuRadius: number; // px, 0-40 (27 = the "Round Main Menu and QAM" theme at 0.8)
  cleanLaunch: boolean; // plainer game-launch screen (Clean Game Launch)
  launchInfo: boolean; // a spinner and a progress bar over the launch screen
  hideVolume: boolean; // hide the volume label
  keyboardRound: boolean; // rounded on-screen keyboard keys
  keyboardRadius: number; // px, one of KEYBOARD_RADII
  whiteText: boolean; // white text in menus and settings (part of the theme)
  theme: boolean; // the Obsidiana black + accent colour theme
  color: string; // the accent: one of COLORS
  textLarge: boolean; // bigger text in the theme
  motion: boolean; // covers grow when chosen, changes ease in
  // The game page's box: how long to beat (HLTB for Deck's options)...
  hltbShow: boolean; // show how long to beat in the box at all
  // ...and the progress bar
  progressShow: boolean;
  statsX: number;
  statsY: number;
  hltbMain: boolean;
  hltbMainPlus: boolean;
  hltbComplete: boolean;
  hltbAllStyles: boolean;
  hltbDetails: boolean; // the "View details" button
  hltbCustom: boolean; // customise the appearance
  hltbTextShadow: boolean;
  hltbX: number; // 0-100: how long to beat across the box (50 = centred)
  hltbY: number; // 0-100: how long to beat down the box
  hltbTextScale: number; // percent, 75-150
  // ...and the player count (PlayCount's options)
  players: boolean;
  playersIcon: string; // one of PLAYER_ICONS
  playersAnimate: boolean;
  playersSize: number; // 0.7-1.5
  playersHideOnline: boolean;
  playersX: number; // 0-100: player count across the box
  playersY: number; // 0-100: player count down the box
  playersRounded: boolean;
  playersCustomColors: boolean;
  playersBadgeColor: string; // hex
  playersTextColor: string;
  playersIconColor: string;
}
export const PLAYER_ICONS = ["dot", "signal", "wifi", "globe", "users", "gamepad", "power"];
export const CAPSULES = ["normal", "large", "xl"] as const;
export type Capsule = (typeof CAPSULES)[number];
// Cover height in px (the width follows: 2:3). Stock Vistazo is 150.
export const CAPSULE_H: Record<Capsule, number> = { normal: 150, large: 210, xl: 260 };
export const AVATARS = ["round", "rounded", "steam"] as const;
export type Avatar = (typeof AVATARS)[number];

const KEY = "vistazo:settings";
export const COLORS = ["Lima", "Fucsia", "Azul", "Sobrio"];
const DEFAULTS: Settings = { aOpensPage: false, shelves: ["installed"], avatar: "round", capsule: "large", menuRound: true, menuRadius: 27, whiteText: true, theme: true, color: "Lima", textLarge: false, cleanLaunch: true, launchInfo: true, hideVolume: true, keyboardRound: true, keyboardRadius: 10, motion: true,
  hltbShow: true, progressShow: true, statsX: 50, statsY: 100,
  hltbMain: true, hltbMainPlus: true, hltbComplete: true, hltbAllStyles: true, hltbDetails: true,
  hltbCustom: false, hltbTextShadow: false, hltbTextScale: 100, hltbX: 50, hltbY: 45,
  players: true, playersIcon: "dot", playersAnimate: true, playersSize: 1, playersHideOnline: false, playersX: 50, playersY: 0,
  playersRounded: true, playersCustomColors: false, playersBadgeColor: "#4B9EEA", playersTextColor: "#FFFFFF", playersIconColor: "#4CAF50",
};

function read(): Settings {
  const saved = safe(() => JSON.parse(localStorage.getItem(KEY) ?? "null"), {});
  const out = { ...DEFAULTS };
  for (const k of Object.keys(DEFAULTS) as (keyof Settings)[]) {
    const v = saved[k];
    if (typeof v === typeof DEFAULTS[k] && !Array.isArray(DEFAULTS[k])) (out as any)[k] = v;
    else if (Array.isArray(DEFAULTS[k]) && Array.isArray(v)) (out as any)[k] = v.filter((x: unknown) => typeof x === "string");
  }
  // The first layout (0.26.0) had other defaults; anyone still on them gets the new ones.
  if (saved.hltbY === 90 && saved.playersY === 10) {
    out.hltbY = DEFAULTS.hltbY;
    out.playersY = DEFAULTS.playersY;
  }
  if (!AVATARS.includes(out.avatar)) out.avatar = DEFAULTS.avatar;
  if (!CAPSULES.includes(out.capsule)) out.capsule = DEFAULTS.capsule;
  if (!PLAYER_ICONS.includes(out.playersIcon)) out.playersIcon = DEFAULTS.playersIcon;
  out.menuRadius = Math.min(40, Math.max(0, Math.round(Number(out.menuRadius ?? 27)) || 0));
  if (!COLORS.includes(out.color)) out.color = DEFAULTS.color;
  if (![1, 2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20].includes(out.keyboardRadius)) out.keyboardRadius = 10;
  for (const k of ["hltbX", "hltbY", "playersX", "playersY", "statsX", "statsY"] as const)
    out[k] = Math.min(100, Math.max(0, Math.round(Number(out[k] ?? DEFAULTS[k]))));
  out.hltbTextScale = Math.min(150, Math.max(75, Number(out.hltbTextScale) || 100));
  out.playersSize = Math.min(1.5, Math.max(0.7, Number(out.playersSize) || 1));
  for (const k of ["playersBadgeColor", "playersTextColor", "playersIconColor"] as const)
    if (!/^#[0-9a-fA-F]{6}$/.test(out[k])) out[k] = DEFAULTS[k];
  return out;
}

let current = read();
const listeners = new Set<(s: Settings) => void>();

export const settings = () => current;

export function setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  if (current[key] === value) return;
  current = { ...current, [key]: value };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* storage unavailable: the choice lasts until Steam restarts */
  }
  for (const fn of listeners) fn(current);
}

// For what is not a component: called with the settings every time one changes.
export function onSettings(fn: (s: Settings) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useSettings(): Settings {
  const [s, set] = useState(current);
  useEffect(() => {
    listeners.add(set);
    return () => {
      listeners.delete(set);
    };
  }, []);
  return s;
}

// Several at once (one change notice, not one per setting).
export function setSettings(patch: Partial<Settings>) {
  for (const k of Object.keys(patch) as (keyof Settings)[]) setSetting(k, patch[k] as never);
}
export const DEFAULT_SETTINGS = (): Settings => ({ ...DEFAULTS });
