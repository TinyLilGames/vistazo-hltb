import { ConfirmModal, Navigation, showModal } from "@decky/ui";
import { runningAppIds } from "./data";
import { num, t } from "./i18n";
import { isUnloaded } from "./lifecycle";
import { safe } from "./safe";

// What a player does with a Steam game besides playing it: open its store page or its Workshop, and
// uninstall it. Used by the cover's menu on the home.
declare const SteamClient: any;
declare const appStore: any;
declare const appDetailsStore: any;

function formatSize(bytes: number): string | null {
  if (!bytes) return null;
  const gb = bytes / 1024 ** 3;
  if (gb >= 1) return `${num(gb, 1)} GB`;
  return `${num(Math.round(bytes / 1024 ** 2))} MB`;
}

const overviewOf = (appid: number): any => safe(() => appStore.GetAppOverviewByAppID(appid), null);

export const openWorkshop = (appid: number) =>
  Navigation.NavigateToSteamWeb(`https://steamcommunity.com/app/${appid}/workshop/`);

// Steam says it for sure once it has read the game's details, which it does on its page; before
// that (on the home) the store's own category for it is all there is.
const WORKSHOP_CATEGORY = 30;
export function hasWorkshop(appid: number): boolean {
  const known = safe(() => appDetailsStore.GetAppDetails(appid)?.bWorkshopVisible, undefined);
  if (typeof known === "boolean") return known;
  return safe(() => !!overviewOf(appid).store_category.includes(WORKSHOP_CATEGORY), false);
}

// On this machine, not on another one Steam could stream it from.
const isInstalled = (appid: number) =>
  safe(() => !!overviewOf(appid).local_per_client_data?.installed, false);
// Nor one that is running, or that family settings block: Steam does not offer it there either.
export const canUninstall = (appid: number) =>
  isInstalled(appid) && !runningAppIds().has(appid) && !safe(() => !!overviewOf(appid).BIsAppBlocked?.(), false);

// Told when a game asked to be uninstalled from here is really gone.
const watchers = new Set<() => void>();
export function onUninstalled(fn: () => void): () => void {
  watchers.add(fn);
  return () => {
    watchers.delete(fn);
  };
}
function waitUntilGone(appid: number, tries = 120) {
  if (isUnloaded() || tries <= 0) return;
  if (isInstalled(appid)) return void setTimeout(() => waitUntilGone(appid, tries - 1), 500);
  watchers.forEach((fn) => fn());
}

// Asks first, as Steam does; the button already selected is the one that leaves things as they are.
export function askUninstall(appid: number) {
  if (!canUninstall(appid)) return;
  const o = overviewOf(appid);
  const size = formatSize(Number(o?.size_on_disk ?? 0) || 0);
  showModal(
    <ConfirmModal
      strTitle={t.uninstallTitle(String(o?.display_name ?? ""))}
      strDescription={t.uninstallBody(size)}
      strOKButtonText={t.uninstall}
      bDestructiveWarning
      {...({ focusButton: "secondary" } as any)}
      onOK={() => {
        // The same call Steam makes from its own dialog: this machine ("0"), already confirmed.
        safe(() => SteamClient.Installs.OpenUninstallWizard([appid], "0", true), undefined);
        waitUntilGone(appid);
      }}
    />,
  );
}
