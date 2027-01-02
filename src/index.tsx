import { safe } from "./safe";
import { definePlugin, routerHook } from "@decky/api";
import {
  afterPatch,
  createReactTreePatcher,
  findInReactTree,
} from "@decky/ui";
import { createElement, Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Panel, RowActions } from "./Panel";
import { PageLock } from "./PageLock";
import { openAddons } from "./addons";
import { onSettings, settings } from "./settings";
import { watchHeader } from "./header";
import { Home } from "./home/Home";
import { SettingsPanel } from "./SettingsPanel";
import { setupTheme } from "./theme";
import { watchGames } from "./data";
import { watchUpdates } from "./update";
import { installSounds, playUi } from "./sounds";
import { Guard } from "./Guard";
import { BumperHint } from "./BumperHint";
import { watchAchievementGuides } from "./achievementGuide";
import { navFocus } from "./focus";
import { pageOf } from "./Panel";
import { markUnloaded } from "./lifecycle";

const ROUTE = "/library/app/:appid";
const HOME = "/library/home";

// Steam store games only: shortcuts (Tender/RomM and other non-Steam apps) keep their own page untouched.
function isSteamGame(overview: any): boolean {
  return overview?.app_type === 1 && safe(() => !overview.BIsModOrShortcut?.(), false);
}

// Each loaded copy of the plugin marks its own wrappers. After unload (uninstall, update) the old
// wrappers may still sit on mounted elements, so they turn into pass-throughs.
const MARK = Symbol("vistazo");
let active = true;
// Set while the open home, drawn through this copy's wrapper, shows a newer copy's screen.
let homeTaken = false;
const isOurs = (x: any) => !!x && x[MARK] === true;
const ours = <T,>(x: T): T => {
  (x as any)[MARK] = true;
  return x;
};

type After = (props: any, out: any) => any;
const wrapCache = new Map<string, WeakMap<object, any>>();

// Steam renders the app page through nested function / memo components. To change their output we
// swap the element's type for a wrapper that calls the original and post-processes the result.
// Wrappers are cached per original type so React keeps the same identity and never remounts.
function wrapType(el: any, tag: string, after: After) {
  const orig = el?.type;
  if (!orig || isOurs(orig)) return;
  let cache = wrapCache.get(tag);
  if (!cache) wrapCache.set(tag, (cache = new WeakMap()));
  let w = cache.get(orig);
  if (!w) {
    const run = (props: any, out: any) => {
      if (!active && !(tag === "home" && homeTaken)) return out;
      try {
        return after(props, out);
      } catch (e) {
        console.error(`[Vistazo] ${tag}`, e);
        return out;
      }
    };
    const wrapFn = (fn: Function) =>
      ours(function (this: any, props: any, ref: any) {
        return run(props, fn.call(this, props, ref));
      });
    if (typeof orig === "function" && orig.prototype?.isReactComponent) {
      const Base = orig as any;
      // Steam's class components are MobX observers: on first render MobX installs its reactive render
      // as an own property via Object.defineProperty, after which the prototype render is bypassed.
      // Other plugins may wrap the same class the same way, so we chain instead of replacing:
      // intercept that defineProperty for this instance and wrap whatever render ends up installed.
      const wrapOwn = (self: any, fn: Function) =>
        ours(function (...r: any[]) {
          return run(self.props, fn.apply(self, r));
        });
      const needsWrap = (d: PropertyDescriptor | undefined) =>
        !!d && typeof d.value === "function" && !isOurs(d.value);
      const adoptOwnRender = (self: any) => {
        const d = Object.getOwnPropertyDescriptor(self, "render");
        if (needsWrap(d)) {
          Object.defineProperty(self, "render", {
            ...d,
            value: wrapOwn(self, d!.value),
          });
        }
      };
      w = class extends Base {
        constructor(...args: any[]) {
          super(...args);
          adoptOwnRender(this);
        }
        render(...rargs: any[]) {
          const self = this as any;
          const define = Object.defineProperty;
          Object.defineProperty = function (
            o: any,
            k: PropertyKey,
            d: PropertyDescriptor,
          ) {
            if (o === self && k === "render" && needsWrap(d))
              d = { ...d, value: wrapOwn(self, d.value) };
            return define.call(Object, o, k, d);
          } as typeof Object.defineProperty;
          let out;
          try {
            out = super.render(...rargs);
          } finally {
            Object.defineProperty = define;
          }
          adoptOwnRender(self);
          return run(self.props, out);
        }
      };
      ours(w);
    } else if (typeof orig === "function") {
      w = wrapFn(orig);
    } else if (typeof orig === "object" && typeof orig.type === "function") {
      w = { ...orig, type: wrapFn(orig.type), [MARK]: true }; // React.memo
    } else if (typeof orig === "object" && typeof orig.render === "function") {
      w = { ...orig, render: wrapFn(orig.render), [MARK]: true }; // forwardRef
    } else {
      return;
    }
    cache.set(orig, w);
  }
  el.type = w;
}

// One console line per broken hook, not one per render, so a Steam update that moves things is visible.
const reported = new Set<string>();
function missed(what: string) {
  if (reported.has(what)) return;
  reported.add(what);
  console.warn(`[Vistazo] ${what}: Steam's page changed shape; leaving it as is`);
}

function findAll(node: any, pred: (x: any) => boolean, acc: any[] = []): any[] {
  if (!node || typeof node !== "object") return acc;
  if (Array.isArray(node)) {
    for (const n of node) findAll(n, pred, acc);
    return acc;
  }
  if (pred(node)) {
    acc.push(node);
    return acc;
  }
  return findAll(node.props?.children, pred, acc);
}

// Body under the hero renders a list: [play bar, cloud status, …, tabs]. The tabs entry is a focus
// wrapper around the tab-strip host. Put the panel right before it.
const isTabsHost = (x: any) =>
  x?.props?.fnOnCancelFromTabHeader !== undefined && x?.props?.setSections;
const isBody = (x: any) =>
  x?.props?.onGameInfoToggle !== undefined &&
  x?.props?.setSections &&
  x?.props?.overview;

// Steam's play row: [play button, last session and play time, controller and settings buttons].
// What an add-on offers to do with the game (play on GeForce NOW) goes right after the play button,
// inside the row. Only while the GeForce NOW setting is on.
const isPlayStats = (x: any) => x?.props?.statusPanelType !== undefined && x?.props?.overview;
function afterPlayBar(props: any, out: any) {
  if (!isSteamGame(props?.overview) || !settings().geforceNow) return out;
  const row = findInReactTree(
    out,
    (x: any) => Array.isArray(x?.props?.children) && x.props.children.some(isPlayStats),
  );
  if (!row) {
    // The row is drawn a component or two deeper (same props); follow them.
    for (const inner of findAll(out, isBody)) wrapType(inner, "play-bar", afterPlayBar);
    return out;
  }
  const kids: any[] = row.props.children;
  if (!kids.some((c: any) => c?.key === "vistazo-acts"))
    kids.splice(kids.findIndex(isPlayStats), 0, createElement(RowSwitch, { key: "vistazo-acts", appid: props.overview.appid }));
  return out;
}

function afterBody(props: any, out: any) {
  const overview = props?.overview;
  if (!isSteamGame(overview)) return out;
  const list = findInReactTree(
    out,
    (x: any) =>
      Array.isArray(x?.props?.children) &&
      x.props.children.some((c: any) => c && findInReactTree(c, isTabsHost)),
  );
  if (!list) {
    // Steam nests the body one component deeper (same props); follow it.
    for (const inner of findAll(out, isBody))
      wrapType(inner, "body-inner", afterBody);
    return out;
  }
  const children: any[] = list.props.children;
  for (const c of children) if (isBody(c)) wrapType(c, "play-bar", afterPlayBar);
  const idx = children.findIndex(
    (c: any) => c && findInReactTree(c, isTabsHost),
  );
  // Keep the original tabs in the same boundary as the replacement. If the panel
  // cannot render, the player can still navigate Steam's own page.
  if (idx >= 0 && children[idx]?.key !== "vistazo-tabs") {
    children[idx] = createElement(TabsSwitch, {
      key: "vistazo-tabs", appid: overview.appid, sticky: !!props.bStickyHeader,
    }, children[idx]);
  }
  return out;
}

// A non-Steam game keeps Steam's own page. The lock draws nothing over it and is added next to the
// page. It sits in the details' own output, which is there whatever the body of a shortcut's page
// looks like, and finds the page from where it is.
function shortcutExtras(_overview: any): any[] {
  const s = settings();
  return [
    s.lockShortcuts && createElement(Guard, { name: "page lock", key: "vistazo-lock" }, createElement(PageLock)),
  ].filter(Boolean);
}

function afterDetails(props: any, out: any) {
  if (!isSteamGame(props?.overview)) {
    const extra = props?.overview ? shortcutExtras(props.overview) : [];
    if (extra.length && !reported.has("shortcut")) {
      reported.add("shortcut");
      console.info("[Vistazo] non-Steam page: lock added", props.overview.appid); // for a log, once
    }
    if (!extra.length || !out) return out;
    if (Array.isArray(out)) return [...out, ...extra];
    const kids = out.props?.children;
    if (!out.props || (Array.isArray(kids) && kids.some((c: any) => c?.key === "vistazo-lock")))
      return out;
    return { ...out, props: { ...out.props, children: [...(Array.isArray(kids) ? kids : kids == null ? [] : [kids]), ...extra] } };
  }
  for (const body of findAll(out, isBody)) wrapType(body, "body", afterBody);
  return out;
}

function patchAppPage() {
  return routerHook.addPatch(ROUTE, (tree: any) => {
    const routeProps = findInReactTree(tree, (x: any) => x?.renderFunc);
    if (!routeProps) {
      missed("route");
      return tree;
    }
    const handler = createReactTreePatcher(
      [
        (t: any) =>
          findInReactTree(t, (x: any) => x?.props?.children?.props?.overview)
            ?.props?.children,
      ],
      (_: any, ret: any) => {
        try {
          const details = findInReactTree(
            ret,
            (x: any) =>
              x?.props?.onGameInfoButtonToggle !== undefined &&
              x?.props?.overview,
          );
          if (details) wrapType(details, "details", afterDetails);
          else missed("details");
        } catch (e) {
          console.error("[Vistazo] patch", e);
        }
        return ret;
      },
      "Vistazo",
    );
    afterPatch(routeProps, "renderFunc", handler);
    return tree;
  });
}

// Home: our "Escenario" replaces Steam's home (recent games, What's New, Friends and Recommended tabs).
// Steam's home is a memo component whose output is a page frame (header, footer padding) around the
// recent-games shelf and the tabs. We keep the frame, so Steam's top bar stays, and put ours inside.
const isHomeFrame = (x: any) =>
  x?.props?.headerVisibility !== undefined && x?.props?.children;

// If our screen fails to draw (a Steam update moved something it reads), Steam's own shows instead.
// An update loads a new copy of Vistazo while the home may be open, and Steam keeps the old copy's
// screen up until the player leaves it. So each copy announces its home, and the open one hands over.
// No screen in the announcement: that copy is going away, and Steam's own home may come back.
const HOME_READY = "vistazo-home-ready";
const announceHome = (detail: unknown) => window.dispatchEvent(new CustomEvent(HOME_READY, { detail }));
function HomeSwitch({ steam }: { steam: any }) {
  const [shown, setShown] = useState({ screen: Home as any, round: 0 });
  useEffect(() => {
    const take = (e: any) => {
      homeTaken = !!e.detail;
      if (homeTaken) setShown((was) => ({ screen: e.detail, round: was.round + 1 }));
    };
    window.addEventListener(HOME_READY, take);
    return () => {
      window.removeEventListener(HOME_READY, take);
      homeTaken = false;
    };
  }, []);
  return createElement(
    Guard,
    { name: "home", key: shown.round, fallback: steam },
    // The update is usually started from the quick access menu: the focus stays there.
    createElement(shown.screen, { handedOver: shown.round > 0 }),
  );
}
function RowSwitch({ appid }: { appid: number }) {
  return createElement(Guard, { name: "play row", key: appid }, createElement(RowActions, { appid }));
}
function afterHome(_: any, out: any) {
  const frame = findInReactTree(out, isHomeFrame);
  if (!frame) missed("home");
  else
    frame.props = {
      ...frame.props,
      children: createElement(HomeSwitch, { steam: frame.props.children }),
    };
  return out;
}
// R1 on the page shows Steam's own tabs (the activity feed and the rest) in the place of the panel, in a box
// of the panel's height that scrolls by itself: the page stays locked and does not move. The panel slides
// out to the left as the tabs slide in from the right, and the other way round for B. The panel stays
// mounted (hidden) and so does the lock. L1 and R1 are Steam's own while its tabs show: they change tab.
// During a slide the two sit in the same place: the one that comes later is pulled up over the other.
const BUMPER_RIGHT = 6, CANCEL = 2; // GamepadButton
const SLIDE_MS = 280;
function TabsSwitch({ appid, sticky, children }: { appid: number; sticky: boolean; children?: any }) {
  const [steam, setSteam] = useState(false); // which one the player is on
  const [boxOn, setBoxOn] = useState(false); // Steam's tabs are mounted (also while they slide out)
  const [boxH, setBoxH] = useState(0);
  const mark = useRef<HTMLSpanElement>(null);
  const swapped = useRef(false); // not for the first showing of the page, only for a swap
  const busy = useRef(false); // a slide is running
  const [broken, setBroken] = useState(false); // the panel failed: Steam's own tabs already show in its place
  const [page, setPage] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setSteam(false);
    setBoxOn(false);
    setBroken(false);
  }, [appid]);
  const panelEl = () => mark.current?.nextElementSibling as HTMLElement | null;
  const boxEl = () => mark.current?.parentElement?.querySelector<HTMLElement>(".vz-steam-box") ?? null;
  useLayoutEffect(() => {
    const own = mark.current ? pageOf(mark.current) : null;
    setPage((was) => (was === own ? was : own));
    const panel = panelEl();
    if (!panel) return;
    const box = boxEl();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (steam && box) {
      const done = () => {
        panel.style.display = "none";
        box.style.marginTop = "";
        busy.current = false;
      };
      if (!swapped.current || calm) return done();
      busy.current = true;
      box.style.marginTop = `-${boxH}px`;
      const opts = { duration: SLIDE_MS, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "both" as const };
      safe(() => panel.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(-100%)", opacity: 0 }], opts), undefined);
      const a = safe(() => box.animate([{ transform: "translateX(100%)", opacity: 0 }, { transform: "none", opacity: 1 }], opts), undefined);
      if (a) a.onfinish = () => (a.cancel(), panel.getAnimations().forEach((x) => x.cancel()), done());
      else done();
    } else if (!steam && box) {
      // On the way back: the panel is shown again under the box, which slides out to the right.
      const done = () => {
        busy.current = false;
        setBoxOn(false);
      };
      panel.style.display = "";
      if (calm) return done();
      busy.current = true;
      box.style.marginTop = `-${panel.offsetHeight}px`;
      const opts = { duration: SLIDE_MS, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "both" as const };
      safe(() => panel.animate([{ transform: "translateX(-100%)", opacity: 0 }, { transform: "none", opacity: 1 }], opts), undefined);
      const a = safe(() => box.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(100%)", opacity: 0 }], opts), undefined);
      if (a) a.onfinish = () => (panel.getAnimations().forEach((x) => x.cancel()), done());
      else done();
    } else {
      panel.style.display = "";
    }
  }, [steam, boxOn]);
  // Focus goes to the first thing of what now shows, tried until it is there (a frame or two).
  const focusShown = (toSteam: boolean) => {
    let tries = 0;
    const step = () => {
      const first = (toSteam ? boxEl() : panelEl())?.querySelector<HTMLElement>("[tabindex]");
      if (first) return navFocus(first);
      if (++tries < 12) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  useEffect(() => {
    const doc = mark.current?.ownerDocument;
    if (!doc) return;
    const onButton = (e: any) => {
      const b = e?.detail?.button;
      const el = mark.current;
      const pg = el && pageOf(el);
      const at = e.target as Node | null;
      if (!el || !pg || !at || !pg.contains(at) || !el.getClientRects().length) return;
      const to = b === BUMPER_RIGHT && !steam ? true : b === CANCEL && steam ? false : null;
      if (to === null || broken) return;
      e.stopPropagation();
      e.preventDefault();
      if (busy.current) return; // one slide at a time
      swapped.current = true;
      playUi("deck_ui_tab_transition_01"); // the swipe sound the shelves of the home use
      if (to) {
        setBoxH(panelEl()?.offsetHeight ?? 0);
        setBoxOn(true);
      }
      setSteam(to);
      focusShown(to);
    };
    doc.addEventListener("vgp_onbuttondown", onButton, true);
    return () => doc.removeEventListener("vgp_onbuttondown", onButton, true);
  }, [steam, broken]);
  const marker = createElement("span", { key: "mark", ref: mark, style: { position: "absolute", width: 0, height: 0, pointerEvents: "none" } });
  const hint = !page || broken || (sticky && !steam) ? null : createElement(Guard, { name: "bumper hint", key: "hint" }, createElement(BumperHint, { page, steam }));
  if (sticky && !steam && !boxOn) return createElement(Fragment, null, marker);
  return createElement(
    Fragment,
    null,
    marker,
    createElement(Guard, { name: "page", key: appid, fallback: children, onFail: () => setBroken(true) }, createElement(Panel, { appid })),
    boxOn &&
      createElement(
        "div",
        { key: "box", className: "vz-steam-box", style: { height: boxH || undefined, overflowY: "auto", overflowX: "hidden", overscrollBehavior: "contain" } },
        children,
      ),
    hint,
  );
}


function patchHome() {
  return routerHook.addPatch(HOME, (props: any) => {
    try {
      const el = props.children?.type?.({}); // Decky's wrapper returns the original home element
      if (el?.type) {
        wrapType(el, "home", afterHome);
        props.children = el;
      }
    } catch (e) {
      console.error("[Vistazo] home", e);
    }
    return props;
  });
}

// An open eye: "vistazo" means a glance. Drawn with the current colour so Decky's list styles it.
function GlanceIcon() {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true">
      <path
        d="M2 12c2.6-4.4 6-6.6 10-6.6s7.4 2.2 10 6.6c-2.6 4.4-6 6.6-10 6.6S4.6 16.4 2 12z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3.2" fill="currentColor" />
    </svg>
  );
}

// Decky keeps the plugin page that was open in the quick access menu when Vistazo reloads (an
// update or a reinstall): it goes on showing the old copy, which no longer sees the add-ons, until
// the player goes back and in again. The old copy hands the page over to the new one once Decky
// lists it, and gives up after a while if no new copy comes.
declare const DeckyPluginLoader: any;
function handOverPage(content: unknown) {
  let tries = 0;
  const step = () => {
    const state = safe(() => DeckyPluginLoader.deckyState, null);
    const now = safe(() => state?.publicState(), null);
    if (!now || now.activePlugin?.content !== content) return; // not open, or already handed over
    const next = now.plugins?.find((p: any) => p.name === "Vistazo +HLTB" && p.content !== content);
    if (next) return void safe(() => state.setActivePlugin("Vistazo +HLTB"), undefined);
    if (++tries < 60) setTimeout(step, 1000);
  };
  setTimeout(step, 1000);
}

export default definePlugin(() => {
  const patch = patchAppPage();
  const homePatch = patchHome();
  const removeSounds = installSounds(() => true);
  void setupTheme();
  const stopWatching = watchGames();
  const stopUpdates = watchUpdates();
  const stopHeader = watchHeader();
  const stopGuides = watchAchievementGuides();
  // The GeForce NOW add-on talks to Vistazo through window.Vistazo, there only while the setting is on.
  let closeAddons: (() => void) | null = null;
  const syncAddons = (on: boolean) => {
    if (on && !closeAddons) closeAddons = openAddons();
    else if (!on && closeAddons) {
      closeAddons();
      closeAddons = null;
    }
  };
  syncAddons(settings().geforceNow);
  const stopSettings = onSettings((s) => syncAddons(s.geforceNow));
  const content = <SettingsPanel />;
  announceHome(Home);
  return {
    name: "Vistazo +HLTB",
    titleView: <div>Vistazo +HLTB</div>,
    content,
    icon: <GlanceIcon />,
    onDismount() {
      active = false;
      announceHome(null);
      markUnloaded();
      removeSounds();
      stopWatching();
      stopUpdates();
      stopHeader();
      stopGuides();
      stopSettings();
      syncAddons(false);
      routerHook.removePatch(ROUTE, patch);
      routerHook.removePatch(HOME, homePatch);
      handOverPage(content);
    },
  };
});
