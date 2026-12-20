import { Settings } from "./settings";

// Small CSS Loader themes brought in as options. Their class names are matched by the readable part
// only (the hash after it changes with Steam updates); the volume label has no readable part, so
// that one can stop working after a Steam update.

// "Clean Game Launch" (Niko): a plainer, quicker "launching" screen.
const CLEAN_LAUNCH = `
[class*="applaunchingdetails_ControlOverviewContainer_"], [class*="applaunchingdetails_Divider_"] { display: none; }
[class*="applaunchingdetails_LogoOrTitleContainer_"] { animation-name: vz-slide; animation-duration: 800ms; min-height: 100%; height: 90vh; }
[class*="applaunchingdetails_LaunchStatus_"] { text-transform: uppercase; animation: vz-slide2 1.35s; }
@keyframes vz-slide { 0% { transform: translateY(-100vh) scaleY(2.5) scaleX(.2); transform-origin: 50% 0; filter: blur(40vh); opacity: 0; } 100% { transform: translateY(0) scaleY(1) scaleX(1); transform-origin: 50% 50%; filter: blur(0); opacity: 1; } }
@keyframes vz-slide2 { 0% { transform: translateY(100vh) scaleY(2.5) scaleX(.2); transform-origin: 50% 100%; filter: blur(40vh); opacity: 0; } 100% { transform: translateY(0) scaleY(1) scaleX(1); transform-origin: 50% 50%; filter: blur(0); opacity: 1; } }
`;

// "Hide Volume Label" (Meembles + Star).
const HIDE_VOLUME = `._262HYOO7NeVYCDvFcy8-BF { display: none !important; }`;

export const KEYBOARD_RADII = [1, 2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20];

// "Rounded Keyboard" (CootMoon).
const keyboard = (px: number) => `
:root { --keyboard-rounding-amount: ${px}px !important; }
.DefaultTheme [class*="virtualkeyboard_KeyboardKey_"] { border-radius: var(--keyboard-rounding-amount); box-shadow: 0 0 2.5px #1d1d1dcf; transform: scale(0.98); }
.DefaultTheme [class*="virtualkeyboard_Touched_"] { z-index: 999; }
.DefaultTheme [class*="virtualkeyboard_KeyboardExtendedRow_"] [class*="virtualkeyboard_KeyboardExtendedKey_"] { border-radius: var(--keyboard-rounding-amount); }
`;

export function extrasCss(s: Settings): string {
  return [
    s.cleanLaunch ? CLEAN_LAUNCH : "",
    s.hideVolume ? HIDE_VOLUME : "",
    s.keyboardRound ? keyboard(s.keyboardRadius) : "",
  ]
    .join("")
    .trim();
}

// White text by default in the menus and settings. Steam's own text there is a pale blue that
// disappears on the black theme. At the lowest priority, so Obsidiana's deliberate greys and its dark
// text on the accent-filled buttons (`.Primary`) still win.
export const WHITE_TEXT = `
:where([class*="quickaccessmenu_"] *, [class*="mainmenu_"] *, [class*="gamepadcontextmenu_"] *, [class*="gamepaddialog_"] *, [class*="gamepadtabbedpage_"] *, [class*="gamepadpagedsettings_"] *):not(.Primary):not(.Primary *):not(a) {
  color: var(--obs-text, #ffffff) !important;
}
`;

// A safety net for the focus highlight in the menus. Obsidiana paints the focused row dark and its
// text white; some of its rules name Steam classes that are only a hash, and after a Steam update
// those stop matching while the text rules still do, which leaves white text on Steam's white
// highlight. `:where` keeps these at the lowest priority, so any real Obsidiana rule that still
// matches wins over them.
export const FOCUS_FALLBACK = `
:where([class*="mainmenu_"] .gpfocus:not(.Primary), [class*="gamepadcontextmenu_"] .gpfocus:not(.Primary), [class*="quickaccessmenu_"] .gpfocus:not([class*="quickaccessmenu_Tab_"]):not(.Primary)) {
  background: var(--obs-focus-bg, #1a1a1a) !important;
  border-radius: 10px;
}
:where([class*="mainmenu_"] .gpfocus:not(.Primary), [class*="mainmenu_"] .gpfocus:not(.Primary) *, [class*="gamepadcontextmenu_"] .gpfocus:not(.Primary), [class*="gamepadcontextmenu_"] .gpfocus:not(.Primary) *, [class*="quickaccessmenu_"] .gpfocus:not([class*="quickaccessmenu_Tab_"]):not(.Primary), [class*="quickaccessmenu_"] .gpfocus:not([class*="quickaccessmenu_Tab_"]):not(.Primary) *) {
  color: var(--obs-focus-fg, #fff) !important;
}
`;
