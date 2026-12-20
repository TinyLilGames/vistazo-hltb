import { callable } from "@decky/api";
import { quickAccessMenuClasses } from "@decky/ui";
import { safe } from "./safe";
import { LARGE_TEXT, extrasCss } from "./extras";
import { Settings, onSettings, settings } from "./settings";

// What Vistazo puts into Steam's windows: rounded menus, the optional extras, larger settings text,
// and the motion switch Vistazo's own screens read (--obs-motion). No colour theme. They go in two
// ways:
//  - from here, into the main window and any window Steam lists (and into the quick access menu's
//    document, which it hands over, see registerDoc);
//  - from the backend (main.py), through Steam's debugger, into the main, quick access and main
//    menu windows, which are separate browser views (the main menu is made when it opens).

// Rounded menus, as in "Round Main Menu and QAM": the quick access menu rounds its left corners (it
// slides in from the right edge), the main menu its right corners. The class names are matched by
// their readable part, plus the real ones looked up in Steam's modules at runtime.
const cls = (...names: (string | undefined)[]) =>
  names.filter((n): n is string => !!n && /^[\w-]+$/.test(n)).map((n) => `.${n}`);
function roundCss(px: number): string {
  const qam: any = safe<any>(() => quickAccessMenuClasses, {});
  const left = [
    ...cls(qam.Container, qam.Menu),
    '[class*="quickaccessmenu_Container_"]',
    '[class*="quickaccessmenu_Menu_"]',
  ];
  // Steam (SteamOS 3.9.8 and later) renamed the main menu's classes to short hashes: `.cTzdmBsj0u8-` is
  // its Menu there. The older names stay for older Steam builds.
  const right = [
    '[class*="mainmenu_Menu_"]',
    '[class*="mainmenu_Open_"]',
    '[class*="mainmenu_Container_"]',
    ".cTzdmBsj0u8-",
  ];
  return (
    `${left.join(",\n")} { border-radius: ${px}px 0 0 ${px}px !important; }\n` +
    `${right.join(",\n")} { border-radius: 0 ${px}px ${px}px 0 !important; }`
  );
}

// Every variable and the extra stylesheet (under the key __css), by name.
export function themeVars(s: Settings = settings()): Record<string, string> {
  const vars: Record<string, string> = { "--obs-motion": s.motion ? "1" : "0" };
  const css = [s.textLarge ? LARGE_TEXT : "", s.menuRound && s.menuRadius > 0 ? roundCss(s.menuRadius) : "", extrasCss(s)]
    .filter(Boolean)
    .join("\n");
  if (css) vars.__css = css;
  return vars;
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
