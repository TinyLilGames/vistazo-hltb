import { Focusable, Navigation } from "@decky/ui";
import type { ReactNode } from "react";
import { safe } from "./safe";
import { t } from "./i18n";
import { useSettings } from "./settings";

// X on a Steam game page opens the game's Community Hub (activity, guides, screenshots, discussions)
// in Steam's web view: with the page locked in place, Steam's own way down to it is out of reach.
// It wraps the page body without drawing anything itself, so every button on the page counts.
export function HubKey({ appid, children }: { appid: number; children?: ReactNode }) {
  const { hubButton } = useSettings();
  if (!hubButton) return <>{children}</>;
  return (
    <Focusable
      noFocusRing
      style={{ display: "contents" }}
      onSecondaryButton={() => safe(() => Navigation.NavigateToSteamWeb(`https://steamcommunity.com/app/${appid}`), undefined)}
      onSecondaryActionDescription={t.hub}
    >
      {children}
    </Focusable>
  );
}
