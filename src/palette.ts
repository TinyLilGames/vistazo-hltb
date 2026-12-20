import { callable } from "@decky/api";
import { safe } from "./safe";
import { COLORS, Settings, onSettings, settings } from "./settings";

// The colour theme: true black and one vivid colour, with no stylesheet and no class names.
// Steam's own colours are CSS variables (--gpSystem*, --gpColor-*, --gpBackground-*), so setting
// them on a window's root element recolours every screen that reads them, and a Steam update does
// not rename them the way it renames classes. Vistazo's own screens read --obs-* variables, which
// are set the same way. They are put in Steam's windows two ways:
//  - from here, into the main window and any window Steam lists (and into the quick access menu's
//    document, which it hands over, see registerDoc);
//  - from the backend (main.py), through Steam's debugger, into the main, quick access and main
//    menu views, which this code cannot always reach.
declare const SteamUIStore: any;

type Palette = { accent: string; rgb: [number, number, number]; accent2: string; on: string; ring?: string };
const PALETTES: Record<string, Palette> = {
  Lima: { accent: "#b8f35a", rgb: [184, 243, 90], accent2: "#8fd63f", on: "#0b0f05" },
  Fucsia: { accent: "#ff5fae", rgb: [255, 95, 174], accent2: "#e8449a", on: "#1a0510" },
  Azul: { accent: "#5c9bff", rgb: [92, 155, 255], accent2: "#3f7fef", on: "#050a1a" },
  Sobrio: { accent: "#f2f2f2", rgb: [242, 242, 242], accent2: "#cfcfcf", on: "#0a0a0a", ring: "#ffffff" },
};

const hex = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
// Mixes a colour with black (t < 0) or white (t > 0).
function shade([r, g, b]: [number, number, number], t: number): string {
  const to = t < 0 ? 0 : 255;
  const k = Math.abs(t);
  return `#${hex(r + (to - r) * k)}${hex(g + (to - g) * k)}${hex(b + (to - b) * k)}`;
}

// Every variable the theme sets, by name. {} means "no theme".
// Rounded corners for Steam's menus. Steam's class names carry a hash that changes, so these match
// the readable part of the name only.
const MENU_PARTS = [
  "contextmenu_contextMenu",
  "quickaccessmenu_Container",
  "quickaccessmenu_Menu",
  "mainmenu_Container",
  "mainmenu_MainMenu",
  "gamepaddialog_ModalDialog",
  "modaldialog_",
];
const roundCss = (px: number) =>
  `${MENU_PARTS.map((p) => `[class*="${p}"]`).join(", ")} { border-radius: ${px}px !important; overflow: hidden; }`;

export function themeVars(s: Settings = settings()): Record<string, string> {
  const vars = colourVars(s);
  if (s.menuRound && s.menuRadius > 0) vars.__css = roundCss(s.menuRadius);
  return vars;
}

function colourVars(s: Settings): Record<string, string> {
  if (!s.theme) return {};
  const p = PALETTES[COLORS.includes(s.color) ? s.color : "Lima"];
  const [r, g, b] = p.rgb;
  const tint = (a: number) => `rgba(${r}, ${g}, ${b}, ${a})`;
  return {
    // Steam: surfaces go to black and graphite...
    "--gpSystemDarkestGrey": "#000000",
    "--gpSystemDarkerGrey": "#080808",
    "--gpSystemDarkGrey": "#121212",
    "--gpBackground-DarkSofter": "rgba(0, 0, 0, 0.2)",
    "--gpBackground-DarkSoft": "rgba(0, 0, 0, 0.4)",
    "--gpBackground-DarkMedium": "rgba(0, 0, 0, 0.6)",
    "--gpBackground-DarkHard": "rgba(0, 0, 0, 0.8)",
    // ...and the blue Steam uses for what is selected or pressable becomes the chosen colour.
    "--gpColor-Blue": p.accent,
    "--gpColor-BlueHi": p.accent2,
    "--gpColor-DustyBlue": shade(p.rgb, -0.45),
    "--gpColor-LightBlue": shade(p.rgb, 0.6),
    "--gpColor-ChalkyBlue": p.accent,
    "--gpBackground-LightSofter": tint(0.14),
    "--gpBackground-LightSoft": tint(0.28),
    "--gpBackground-LightMedium": tint(0.42),
    "--gpBackground-LightHard": tint(0.56),
    "--gpBackground-LightHarder": tint(0.68),
    // Vistazo's own screens.
    "--obs-bg": "#000000",
    "--obs-surface": "#121212",
    "--obs-surface-2": "#1c1c1c",
    "--obs-accent": p.accent,
    "--obs-accent-rgb": `${r}, ${g}, ${b}`,
    "--obs-accent-2": p.accent2,
    "--obs-on-accent": p.on,
    "--obs-ring": p.ring ?? p.accent,
    "--obs-motion": s.motion ? "1" : "0",
  };
}

const sendVars = callable<[Record<string, string>], boolean>("set_theme_vars");
export const themeStatus = callable<[], { tabs: string[]; seen: string[]; error: string }>("theme_status");

const MARK = "data-vz-names"; // which properties we set on a window, so they can be taken out again
function paint(doc: Document, vars: Record<string, string>) {
  safe(() => {
    const root = doc.documentElement;
    const names: string[] = safe(() => JSON.parse(root.getAttribute(MARK) ?? "[]"), []);
    for (const el of [root, doc.body]) {
      if (!el) continue;
      for (const n of names) if (!(n in vars)) el.style.removeProperty(n);
      for (const [k, v] of Object.entries(vars)) if (k !== "__css" && el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v, "important");
    }
    // Also as a stylesheet on every element with !important: Steam re-declares some of these
    // variables on inner elements, where the ones on the root would never reach.
    let st = doc.getElementById("vz-theme-css") as HTMLStyleElement | null;
    const keys = Object.keys(vars).filter((k) => k !== "__css");
    if (Object.keys(vars).length) {
      const css = (keys.length ? `*, *::before, *::after { ${keys.map((k) => `${k}: ${vars[k]} !important;`).join(" ")} }\n` : "") + (vars.__css ?? "");
      if (!st) {
        st = doc.createElement("style");
        st.id = "vz-theme-css";
        (doc.head ?? root).appendChild(st);
      }
      if (st.textContent !== css) st.textContent = css;
    } else st?.remove();
    if (Object.keys(vars).length) root.setAttribute(MARK, JSON.stringify(keys));
    else root.removeAttribute(MARK);
  }, undefined);
}

const extra = new Set<Document>(); // documents handed over by components (the quick access menu)
export function registerDoc(doc: Document | null | undefined) {
  if (doc && !extra.has(doc)) {
    extra.add(doc);
    paint(doc, themeVars());
  }
}

function windows(): Document[] {
  const out = new Set<Document>();
  const add = (d: any) => d?.documentElement && out.add(d);
  safe(() => add(SteamUIStore.WindowStore.GamepadUIMainWindowInstance?.BrowserWindow?.document), undefined);
  safe(() => {
    for (const w of SteamUIStore.WindowStore.SteamUIWindows ?? []) add(w?.BrowserWindow?.document);
  }, undefined);
  for (const d of [...extra]) {
    if (safe(() => d.defaultView?.closed ?? true, true)) extra.delete(d);
    else add(d);
  }
  return [...out];
}

let sent = "";
let sentAt = 0;
function apply() {
  const vars = themeVars();
  for (const d of windows()) paint(d, vars);
  // The backend keeps the other windows in step: told when the colours change, and now and then
  // in case it restarted.
  const key = JSON.stringify(vars);
  if (key !== sent || Date.now() - sentAt > 120_000) {
    sent = key;
    sentAt = Date.now();
    Promise.resolve(sendVars(vars)).catch(() => {
      sentAt = 0; // backend not ready yet: try again on the next round
    });
  }
}

// Keeps the colours in Steam's windows (they come and go, e.g. after desktop mode); returns what
// takes them away when Vistazo unloads.
export function watchTheme(): () => void {
  apply();
  const stop = onSettings(apply);
  const again = window.setInterval(apply, 4000);
  return () => {
    stop();
    window.clearInterval(again);
    for (const d of windows()) paint(d, {});
    Promise.resolve(sendVars({})).catch(() => undefined);
  };
}
