import { Settings } from "./settings";

// Small CSS Loader themes brought in as options. Their class names are matched by the readable part
// only (the hash after it changes with Steam updates); the volume label has no readable part, so
// that one can stop working after a Steam update.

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

// Larger text in Steam's settings screens (Obsidiana's "large text" step): the title 28 px, labels
// 19, section titles and descriptions 15, buttons 17.
const COLUMN = '[class*="gamepadpagedsettings_PagedSettingDialog_ContentColumn_"]';
export const LARGE_TEXT = `
[class*="3A_c3YHYd4YIjA8Y-olnPl"], .DialogControlsSectionHeader, .DialogSubHeader, ${COLUMN} .SettingsDialogSubHeader { font-size: 15px !important; }
${COLUMN} .DialogHeader { font-size: 28px !important; }
${COLUMN} [class*="gamepaddialog_FieldLabel_"] { font-size: 19px !important; }
${COLUMN} [class*="gamepaddialog_FieldDescription_"] { font-size: 15px !important; }
${COLUMN} button.DialogButton { font-size: 17px !important; }
`;
