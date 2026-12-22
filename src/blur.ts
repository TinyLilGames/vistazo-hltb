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
}`;
}

const mainDoc = (): Document | undefined => {
  const doc = safe(() => SteamUIStore.WindowStore.GamepadUIMainWindowInstance?.BrowserWindow?.document, undefined);
  return doc?.head ? doc : undefined;
};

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

// Keeps the rules in Steam's main window (it may not be there yet at start, and is made again after
// leaving desktop mode); returns what takes them away when Vistazo unloads.
export function watchBlur(): () => void {
  let applied: Document | undefined;
  const apply = () => {
    const doc = mainDoc();
    if (applied && applied !== doc && applied.defaultView && !applied.defaultView.closed) applyTo(applied, "");
    applied = doc;
    if (doc) applyTo(doc, css());
  };
  apply();
  const stop = onSettings(apply);
  const again = window.setInterval(apply, 4000);
  return () => {
    stop();
    window.clearInterval(again);
    if (applied) applyTo(applied, "");
    applied = undefined;
  };
}
