import { useEffect, useState } from "react";
import { safe } from "./safe";
import { useSettings } from "./settings";

// A game's accent colour: the main colour of its cover, found on the device, unless the player picked one
// for that game in the Y menu. It colours the progress bar and the focus highlight on the game page.
export const ACCENTS = ["#4B9EEA", "#4CAF50", "#B8F35A", "#F2C94C", "#F2994A", "#EB5757", "#E9568F", "#BB6BD9"] as const;

const PICKED = "vistazo:accents"; // appid -> "#rrggbb" the player chose
const FOUND = "vistazo:accents-found"; // appid -> "#rrggbb" found in the cover, or "" when it had none

const load = (key: string): Record<string, string> => safe(() => JSON.parse(localStorage.getItem(key) ?? "{}") ?? {}, {});
const save = (key: string, v: Record<string, string>) => safe(() => localStorage.setItem(key, JSON.stringify(v)), undefined);

let picked = load(PICKED);
const found = load(FOUND);
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((fn) => fn());

export const pickedAccent = (appid: number): string | null => picked[appid] ?? null;

export function setAccent(appid: number, color: string | null) {
  picked = { ...picked };
  if (color) picked[appid] = color;
  else delete picked[appid];
  save(PICKED, picked);
  changed();
}

export function clearAccents() {
  picked = {};
  save(PICKED, picked);
  changed();
}

// The page's colour variables for an accent: its colour, and as r, g, b for the rgba() uses.
export const accentStyle = (color: string | null): Record<string, string> | undefined =>
  color ? { "--vz-accent": color, "--vz-accent-rgb": rgb(color), "--vz-on-accent": onAccent(color) } : undefined;

// Text that reads on the colour: black on a light one, white on a dark one.
const onAccent = (hex: string) => {
  const [r, g, b] = rgb(hex).split(", ").map(Number);
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#0b0b0b" : "#ffffff";
};

// "#rrggbb" -> "r, g, b", for the rgba() uses of the accent.
export const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ");

// The most vivid colour of the picture: pixels that are neither grey nor dark vote for a slice of the colour
// wheel, the heaviest slice wins, and its colour is lifted until it reads well on a dark page.
function dominant(img: HTMLImageElement): string | null {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, 32, 32);
  const px = ctx.getImageData(0, 0, 32, 32).data; // throws for a picture from another origin
  const weight = new Array(12).fill(0);
  const sum = Array.from({ length: 12 }, () => [0, 0, 0]);
  for (let i = 0; i < px.length; i += 4) {
    const [r, g, b] = [px[i], px[i + 1], px[i + 2]];
    const [h, sat, v] = rgbToHsv(r, g, b);
    if (sat < 0.3 || v < 0.3 || px[i + 3] < 200) continue;
    const bin = Math.floor(h / 30) % 12;
    const w = sat * v;
    weight[bin] += w;
    sum[bin][0] += r * w;
    sum[bin][1] += g * w;
    sum[bin][2] += b * w;
  }
  const best = weight.indexOf(Math.max(...weight));
  if (weight[best] < 1.5) return null; // nothing colourful enough: leave the default
  const [r, g, b] = sum[best].map((x) => x / weight[best]);
  return hex(...lift(r, g, b));
}

// The same hue, brightened and made vivid enough to show on a dark page.
function lift(r: number, g: number, b: number): [number, number, number] {
  const [h, s, v] = rgbToHsv(r, g, b);
  return fromHsv(h, Math.min(0.9, Math.max(0.55, s)), Math.min(0.95, Math.max(0.8, v)));
}

// Colour as hue (0-360), saturation and value (0-1), and back.
export function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, max ? d / max : 0, max / 255];
}

export function fromHsv(h: number, s: number, v: number): [number, number, number] {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

export const hsvOf = (color: string) => rgbToHsv(...(rgb(color).split(", ").map(Number) as [number, number, number]));
export const hsvHex = (h: number, s: number, v: number) => hex(...fromHsv(h, s, v));

const hex = (...c: number[]) => "#" + c.map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, "0")).join("");

// The wider palette of the Y menu: twelve hues around the wheel, each bright and then deep.
export const HUES = [0, 28, 42, 55, 85, 140, 170, 190, 212, 245, 275, 330];
export const MORE_ACCENTS: string[] = [
  ...HUES.map((h) => hsvHex(h, 0.7, 0.95)),
  ...HUES.map((h) => hsvHex(h, 0.85, 0.7)),
];

const sources = (appid: number) => [
  `/assets/${appid}/library_600x900.jpg`,
  `/assets/${appid}_library_600x900.jpg`,
  `https://shared.steamstatic.com/store_item_assets/steam/apps/${appid}/library_600x900.jpg`,
];

function look(appid: number): Promise<string | null> {
  return new Promise((done) => {
    const urls = sources(appid);
    const next = (i: number) => {
      if (i >= urls.length) return done(null);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          done(dominant(img));
        } catch {
          next(i + 1);
        }
      };
      img.onerror = () => next(i + 1);
      img.src = urls[i];
    };
    next(0);
  });
}

const looking = new Map<number, Promise<string | null>>();
function find(appid: number): Promise<string | null> {
  if (appid in found) return Promise.resolve(found[appid] || null);
  let p = looking.get(appid);
  if (!p) {
    p = look(appid).then((c) => {
      found[appid] = c ?? "";
      save(FOUND, found);
      return c;
    });
    looking.set(appid, p);
  }
  return p;
}

// The colour to use for a game: the one picked, else the one found in its cover (when that is on), else none.
export function useAccent(appid: number): string | null {
  const { accentAuto } = useSettings();
  const [, again] = useState(0);
  const [auto, setAuto] = useState<string | null>(found[appid] || null);
  useEffect(() => {
    const fn = () => again((n) => n + 1);
    listeners.add(fn);
    return () => void listeners.delete(fn);
  }, []);
  useEffect(() => {
    let alive = true;
    setAuto(found[appid] || null);
    if (appid in found) return;
    find(appid).then((c) => alive && setAuto(c));
    return () => {
      alive = false;
    };
  }, [appid]);
  return pickedAccent(appid) ?? (accentAuto ? auto : null);
}
