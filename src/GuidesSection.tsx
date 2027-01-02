import { ButtonItem, PanelSection, PanelSectionRow } from "@decky/ui";
import { useEffect, useState } from "react";
import { openGuideList } from "./achievementGuide";
import { runningAppIds } from "./data";
import { t } from "./i18n";
import { safe } from "./safe";
import { settings } from "./settings";

declare const appStore: any;

// At the top of the quick access menu while a game runs: that game's locked achievements (the menu
// works over a game, where the library's Y does not).
export function GuidesSection() {
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 1500);
    return () => clearInterval(id);
  }, []);
  if (!settings().achGuide) return null;
  const appid = [...runningAppIds()][0];
  if (!appid) return null;
  const game = safe(() => String(appStore.GetAppOverviewByAppID(appid).display_name), "");
  return (
    <PanelSection title={t.guidesSection}>
      <PanelSectionRow>
        <ButtonItem layout="below" label={game || undefined} onClick={() => openGuideList(appid)}>
          {t.guideTitle}
        </ButtonItem>
      </PanelSectionRow>
    </PanelSection>
  );
}
