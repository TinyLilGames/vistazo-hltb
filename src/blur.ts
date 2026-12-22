import { safe } from "./safe";
import { onSettings, settings } from "./settings";

// Blurs and darkens what is behind Steam's menus and dialogs, as the CSS Loader theme Better Blur
// does (by the_bukkit, v1.1: its three rules, with the strength and darkness set here instead).
// Vistazo draws them itself in Steam's window, so the theme isn't needed.
declare const SteamUIStore: any;

const STYLE = "vistazo-blur";

function css(): string {
  const { blurOn, blurStrength, blurOpacity } = settings();
  if (!blurOn) return "";
  const px = `${blurStrength}px`;
  const shade = `rgba(7, 9, 13, ${(blurOpacity / 10).toFixed(1)})`;
  // Matched by the readable part of Steam's class names: the letters after it change with each
  // Steam update, and a rule that names them whole stops working. The Obsidiana theme sets these
  // same elements to "no blur" (some with two classes), so the rules start with html to outrank it.
  return `html [class*="backgroundglass_Blur_"] {
  backdrop-filter: blur(${px}) !important;
}
html [class*="backgroundglass_DrawBackground_"] {
  background: ${shade} !important;
  background-color: ${shade} !important;
  backdrop-filter: blur(${px}) !important;
}
html .ModalOverlayContent.ModalOverlayBackground,
html .ModalOverlayBackground {
  backdrop-filter: blur(${px}) !important;
  background: ${shade} !important;
}
/* The quick access menu and Steam's menu: Obsidiana paints them solid black, which leaves nothing to
   blur, so with the blur on they take the same glass as the dialogs. */
html [class*="quickaccessmenu_QuickAccessMenu_"],
html [class*="mainmenu_Menu_"],
html .cTzdmBsj0u8-,
html ._xfZ18oWU_Menu {
  background: ${shade} !important;
  backdrop-filter: blur(${px}) !important;
}
html [class*="quickaccessmenu_Title_"],
html ._xfZ18oWU_NavigationColumn,
html ._xfZ18oWU_NavigationBox,
html ._xfZ18oWU_AppColumn,
html ._xfZ18oWU_ScrollMask {
  background: transparent !important;
  box-shadow: none !important;
}`;
}

declare const FocusNavController: any;

// Steam's windows that draw its menus: the main one and every other with a navigation tree (the quick
// access menu in game, for one).
function documents(): Document[] {
  const docs = new Set<Document>();
  const main = safe(() => SteamUIStore.WindowStore.GamepadUIMainWindowInstance?.BrowserWindow?.document, undefined);
  if (main?.head) docs.add(main);
  const trees = safe(() => FocusNavController.m_ActiveContext?.m_rgGamepadNavigationTrees, []);
  for (const tree of trees ?? []) {
    const doc = tree.m_Root?.m_element?.ownerDocument;
    if (doc?.head) docs.add(doc);
  }
  return [...docs];
}

// What the blur finds in each window right now, for the settings' check button: with a menu open,
// the counts say whether Steam's backgrounds are there and whether the rules reached them.
export function blurReport(): string {
  const docs = documents();
  if (!docs.length) return "No Steam window found";
  const lines = docs.map((doc) => {
    const view = doc.defaultView;
    const glass = doc.querySelectorAll('[class*="backgroundglass_"]').length;
    const overlay = doc.querySelectorAll(".ModalOverlayBackground").length;
    const first = doc.querySelector('[class*="backgroundglass_Blur_"], .ModalOverlayBackground');
    const filter = first && view ? view.getComputedStyle(first).backdropFilter : "-";
    const mine = doc.getElementById(STYLE) ? "rules in" : "no rules";
    return `${(doc.title || "window").slice(0, 18)}: ${mine}, glass ${glass}, dialog ${overlay}, filter ${filter}`;
  });
  const ok = safe(() => CSS.supports("backdrop-filter", "blur(4px)"), false);
  return `${lines.join(" | ")} | blur supported: ${ok ? "yes" : "no"}`;
}

function applyTo(doc: Document, wanted: string) {
  let style = doc.getElementById(STYLE);
  if (!wanted) {
    style?.remove();
    return;
  }
  if (!style) {
    style = doc.createElement("style");
    style.id = STYLE;
    doc.head.appendChild(style);
  }
  if (style.textContent !== wanted) style.textContent = wanted;
}

// Keeps the rules in Steam's windows (they may not be there yet at start, and are made again after
// leaving desktop mode); returns what takes them away when Vistazo unloads.
export function watchBlur(): () => void {
  const applied = new Set<Document>();
  const apply = () => {
    const wanted = css();
    for (const doc of applied) {
      if (!doc.defaultView || doc.defaultView.closed) applied.delete(doc);
    }
    for (const doc of documents()) applied.add(doc);
    for (const doc of applied) applyTo(doc, wanted);
  };
  apply();
  const stop = onSettings(apply);
  const again = window.setInterval(apply, 4000);
  return () => {
    stop();
    window.clearInterval(again);
    for (const doc of applied) applyTo(doc, "");
    applied.clear();
  };
}
