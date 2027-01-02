import { DialogButton, Focusable, ModalRoot, Navigation, showModal } from "@decky/ui";
import { useEffect, useRef, useState } from "react";
import { navFocus } from "./focus";
import { t } from "./i18n";
import { isUnloaded } from "./lifecycle";
import { safe } from "./safe";
import { settings } from "./settings";

// On Steam's own achievements page, Y opens a list of the achievements still locked; choosing one
// offers a guide for it: YouTube or a web search. The list is
// ours (read from Steam's achievement data), so nothing depends on how Steam draws its rows.
declare const SteamUIStore: any;
declare const SteamClient: any;
declare const appStore: any;

const OPTIONS = 4; // GamepadButton (Y)
const PAGE = /\/library\/app\/(\d+)\/achievements/;

const mainWindow = () => safe<any>(() => SteamUIStore.WindowStore.GamepadUIMainWindowInstance?.BrowserWindow, null);

function appidOnPage(win: any): number {
  const w = safe<any>(() => SteamUIStore.WindowStore.GamepadUIMainWindowInstance, null);
  const paths = [
    safe(() => String(win.location.pathname), ""),
    safe(() => String(w.LocationPathName), ""),
    safe(() => String(w.Location?.pathname), ""),
  ];
  for (const p of paths) {
    const hit = PAGE.exec(p);
    if (hit) return Number(hit[1]);
  }
  return 0;
}

interface Locked {
  id: string;
  name: string; // what a search looks for
  shown: string; // what the list says (a hidden one stays hidden there)
  description: string;
  percent: number;
  hidden: boolean;
}

async function readLocked(appid: number): Promise<Locked[] | null> {
  try {
    const res: any = await SteamClient.Apps.GetMyAchievementsForApp(String(appid));
    const list: any[] = res?.data?.rgAchievements ?? [];
    return list
      .filter((a) => !a.bAchieved && a.strName)
      .map((a) => {
        const hidden = !!a.bHidden;
        return {
          id: String(a.strID),
          name: String(a.strName),
          shown: hidden ? t.hiddenAchievement : String(a.strName),
          description: hidden ? t.hiddenAchievementDesc : String(a.strDescription ?? ""),
          percent: Number(a.flAchieved) || 0,
          hidden,
        };
      })
      .sort((a, b) => b.percent - a.percent); // the ones most players have earned first
  } catch {
    return null;
  }
}

const gameName = (appid: number) => safe(() => String(appStore.GetAppOverviewByAppID(appid).display_name), "");

function guideUrls(appid: number, achievement: string) {
  const q = encodeURIComponent(`${gameName(appid)} ${achievement} achievement guide`.trim());
  return {
    youtube: `https://www.youtube.com/results?search_query=${q}`,
    web: `https://duckduckgo.com/?q=${q}`,
  };
}

// Down from the last achievement comes to the first, up from the first to the last.
function wrap(e: any, box: HTMLElement | null) {
  const b = e?.detail?.button;
  if (b !== 9 && b !== 10) return; // GamepadButton DIR_UP, DIR_DOWN
  const rows = box ? Array.from(box.querySelectorAll<HTMLElement>("[tabindex]")).filter((r) => r.getClientRects().length) : [];
  const at = rows.findIndex((r) => r === e.target || r.contains(e.target as Node));
  if (rows.length < 2 || at < 0) return;
  const to = b === 10 && at === rows.length - 1 ? rows[0] : b === 9 && at === 0 ? rows[rows.length - 1] : null;
  if (!to) return;
  e.stopPropagation();
  e.preventDefault();
  navFocus(to);
  to.scrollIntoView({ block: "nearest" });
}

const list: React.CSSProperties = { maxHeight: "72vh", overflowY: "auto", padding: "4px 10px 4px 8px", margin: "0 -4px" /* room for the selection outline */ };

function GuideModal({ appid, closeModal }: { appid: number; closeModal?: () => void }) {
  const [items, setItems] = useState<Locked[] | null | undefined>(undefined);
  const [pick, setPick] = useState<Locked | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const doc = box.current?.ownerDocument;
    if (!doc) return;
    const on = (e: any) => wrap(e, box.current);
    doc.addEventListener("vgp_ondirection", on, true);
    return () => doc.removeEventListener("vgp_ondirection", on, true);
  }, [items, pick]);
  useEffect(() => {
    let live = true;
    void readLocked(appid).then((r) => live && setItems(r));
    return () => {
      live = false;
    };
  }, [appid]);

  const go = (open: () => void) => {
    closeModal?.();
    open();
  };
  if (pick) {
    const u = guideUrls(appid, pick.name);
    return (
      <ModalRoot onCancel={() => setPick(null)} closeModal={closeModal}>
        <div style={{ width: "min(760px, 78vw)" }}>
        <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>{pick.shown}</div>
        <div style={{ opacity: 0.7, marginBottom: 14 }}>{pick.description}</div>
        <Focusable style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <DialogButton onClick={() => go(() => Navigation.NavigateToExternalWeb(u.web))}>{t.guideWeb}</DialogButton>
          <DialogButton onClick={() => go(() => Navigation.NavigateToExternalWeb(u.youtube))}>{t.guideYoutube}</DialogButton>
          <DialogButton onClick={() => setPick(null)}>{t.guideBack}</DialogButton>
        </Focusable>
        </div>
      </ModalRoot>
    );
  }
  return (
    <ModalRoot onCancel={closeModal} closeModal={closeModal}>
      <div style={{ width: "min(760px, 78vw)" }}>
      <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 12 }}>
        {t.guideTitle}
        {items?.length ? <span style={{ opacity: 0.6, marginLeft: 10 }}>{items.length}</span> : null}
      </div>
      {items === undefined ? (
        <div style={{ opacity: 0.7 }}>{t.guideLoading}</div>
      ) : !items?.length ? (
        <div style={{ opacity: 0.7 }}>{items === null ? t.achievementsUnavailable : t.guideNone}</div>
      ) : (
        <div ref={box} style={list}>
        <Focusable style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {items.map((a) => (
            <DialogButton key={a.id} onClick={() => setPick(a)} style={{ textAlign: "left", height: "auto", padding: "10px 14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <span style={{ fontWeight: 600 }}>{a.shown}</span>
                {a.percent > 0 && !a.hidden && <span style={{ opacity: 0.6 }}>{Math.round(a.percent * 10) / 10}%</span>}
              </div>
              <div style={{ opacity: 0.7, fontSize: 13, marginTop: 2, whiteSpace: "normal" }}>{a.description}</div>
            </DialogButton>
          ))}
        </Focusable>
        </div>
      )}
      </div>
    </ModalRoot>
  );
}

export function watchAchievementGuides(): () => void {
  let stop = () => {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  let tries = 0;
  const start = () => {
    const win = mainWindow();
    if (win?.document) {
      stop = listen(win, win.document);
      return;
    }
    if (!isUnloaded() && ++tries < 30) timer = setTimeout(start, 2000); // Steam's window may come a moment later
  };
  start();
  return () => {
    clearTimeout(timer);
    tries = 99;
    stop();
  };
}

function listen(win: any, doc: Document): () => void {
  const onButton = (e: any): void => {
    if (e?.detail?.button !== OPTIONS || isUnloaded() || !settings().achGuide) return;
    const appid = appidOnPage(win);
    if (!appid) return; // only on the achievements page itself
    e.stopPropagation();
    e.preventDefault();
    showModal(<GuideModal appid={appid} />);
  };
  doc.addEventListener("vgp_onbuttondown", onButton, true);
  return () => doc.removeEventListener("vgp_onbuttondown", onButton, true);
}
