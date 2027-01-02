import { t } from "./i18n";
import { ButtonItem, DropdownItem, Field, Focusable, PanelSection, PanelSectionRow, ToggleField } from "@decky/ui";
import { useState } from "react";
import { clearAccents } from "./accent";
import { AVATARS, CAPSULES, Settings, setSetting, useSettings } from "./settings";
import { availableShelves } from "./home/data";
import { checkForUpdate, installUpdate, useUpdate } from "./update";
import { COLOR, COLORS, MOTION, TEXT, setThemeEnabled, setThemeOption, useTheme } from "./theme";
import { installGfn, useGfnVersion } from "./addonList";
import { allAddons, useAddons } from "./addons";
import { Guard } from "./Guard";
import { GuidesSection } from "./GuidesSection";
import { HltbSettings, LayoutSettings, PlayersSettings } from "./BoxSettings";

// Vistazo's settings, in the quick access menu. Following the Apple, Android and Windows guidelines:
// short labels that name what you get, never repeating the section title; one line that says what
// happens when the switch is on; a setting that depends on another says what it needs.
type Flag = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];

const shelfDesc = (id: string) =>
  id === "installed" ? t.installedDesc : id.startsWith("addon:") ? t.addonShelfDesc : t.collectionDesc;

export function SettingsPanel() {
  const s = useSettings();
  // A setting that depends on another says why it is off instead of its usual line.
  const toggle = (key: Flag, label: string, description: string, blockedBy?: string) => (
    <PanelSectionRow>
      <ToggleField
        label={label}
        description={blockedBy ?? description}
        checked={s[key]}
        disabled={!!blockedBy}
        onChange={(v) => setSetting(key, v)}
      />
    </PanelSectionRow>
  );
  const home = (
    <>
      <PanelSection title={t.homeSection}>
        {toggle("aOpensPage", t.aOpensPageLabel, t.aOpensPageDesc)}
      </PanelSection>
      <PanelSection title={t.shelvesSection}>
        {availableShelves().map((shelf) => {
          const on = s.shelves.includes(shelf.id);
          // The last shelf stays on: the home always has one to show.
          const blockedBy = on && s.shelves.length <= 1 ? t.lastShelf : undefined;
          return (
            <PanelSectionRow key={shelf.id}>
              <ToggleField
                label={shelf.label}
                description={blockedBy ?? shelfDesc(shelf.id)}
                checked={on}
                disabled={!!blockedBy}
                onChange={(v) =>
                  setSetting(
                    "shelves",
                    v ? [...s.shelves, shelf.id] : s.shelves.filter((id) => id !== shelf.id),
                  )
                }
              />
            </PanelSectionRow>
          );
        })}
        {toggle("shelfLibrary", t.libraryShelf, t.libraryDesc)}
        {toggle("shelfStore", t.storeShelf, t.storeDesc)}
        {toggle("shelfPlatinum", t.platinumShelf, t.platinumDesc)}
      </PanelSection>
      <PanelSection title={t.capsuleLabel}>
        <PanelSectionRow>
          <DropdownItem
            label={t.capsuleLabel}
            description={t.capsuleDesc}
            rgOptions={CAPSULES.map((c) => ({ data: c, label: t.capsuleNames[c] }))}
            selectedOption={s.capsule}
            onChange={(o) => setSetting("capsule", o.data)}
          />
        </PanelSectionRow>
      </PanelSection>
      <PanelSection title={t.topBarSection}>
        <PanelSectionRow>
          <DropdownItem
            label={t.avatarLabel}
            description={t.avatarDesc}
            rgOptions={AVATARS.map((a) => ({ data: a, label: t.avatarNames[a] }))}
            selectedOption={s.avatar}
            onChange={(o) => setSetting("avatar", o.data)}
          />
        </PanelSectionRow>
      </PanelSection>
    </>
  );
  const themeNow = useTheme();
  const look = <ThemeSection status={themeNow} />;

  // The settings are a short menu of groups, each opening its own few settings: nothing to scroll
  // through to find one. Each row says in a few words how that group stands now.
  const [group, setGroup] = useState<string | null>(lastGroup);
  const open = (g: string | null) => {
    lastGroup = g;
    setGroup(g);
  };
  const shelvesOn = availableShelves().filter((x) => s.shelves.includes(x.id)).length;
  const row = (g: string, label: string, summary: string) => (
    <PanelSectionRow key={g}>
      <Field
        focusable
        highlightOnFocus
        onActivate={() => open(g)}
        onClick={() => open(g)}
        label={label}
        description={summary || undefined}
        bottomSeparator="none"
      >
        <span style={{ opacity: 0.5 }}>›</span>
      </Field>
    </PanelSectionRow>
  );
  const hltbSummary = [s.hltbMain, s.hltbMainPlus, s.hltbComplete, s.hltbAllStyles].some(Boolean)
    ? [t.hltbMain, t.hltbMainPlus, t.hltbComplete, t.hltbAllStyles]
        .filter((_, i) => [s.hltbMain, s.hltbMainPlus, s.hltbComplete, s.hltbAllStyles][i])
        .join(" · ")
    : "";
  const PARENT: Record<string, string | null> = { hltb: "page", players: "page", layout: "page" };
  const back = () => open(group ? PARENT[group] ?? null : null);
  const pageMenu = (
    <>
    <PanelSection title={t.lockSection}>
      {toggle("lockShortcuts", t.lockLabel, t.lockDesc)}
    </PanelSection>
    <PanelSection title={t.boxItemsSection}>
      {toggle("players", t.playersShowLabel, t.playersShowDesc)}
      {toggle("hltbShow", t.hltbShowLabel, t.hltbShowDesc)}
      {toggle("progressShow", t.progressLabel, t.progressDesc)}
      {toggle("newsShow", t.newsShowLabel, t.newsShowDesc)}
      {toggle("achGuide", t.achGuideLabel, t.achGuideDesc)}
    </PanelSection>
    <PanelSection title={t.accentLabel}>
      {toggle("accentAuto", t.accentAutoLabel, t.accentAutoDesc)}
      <PanelSectionRow>
        <ButtonItem layout="below" onClick={clearAccents}>
          {t.accentReset}
        </ButtonItem>
      </PanelSectionRow>
    </PanelSection>
    <PanelSection title={t.groupBoxTitle}>
      {row("hltb", t.hltbSection, hltbSummary)}
      {row("players", t.playersSection, s.players ? t.playersIconNames[s.playersIcon] : "")}
      {row("layout", t.layoutSection, "")}
    </PanelSection>
    </>
  );
  const body =
    group === "home" ? home : group === "look" ? look : group === "page" ? pageMenu : group === "layout" ? <LayoutSettings /> : group === "hltb" ? <HltbSettings /> : group === "players" ? <PlayersSettings /> : null;
  if (body)
    return (
      <Focusable onCancelButton={back}>
        <PanelSection>
          <PanelSectionRow>
            <Field focusable highlightOnFocus onActivate={back} onClick={back} label={`‹  ${group && PARENT[group] ? t.groupPage : t.settingsBack}`} bottomSeparator="none" />
          </PanelSectionRow>
        </PanelSection>
        {body}
      </Focusable>
    );
  const obsidiana = themeNow?.loader && themeNow.theme?.enabled ? `Obsidiana · ${t.colorNames[themeNow.theme.color] ?? ""}` : t.lookOff;
  // Three groups and the version: nothing to scroll through, each row says how its group stands.
  return (
    <>
      <GuidesSection />
      <PanelSection>
        {row("home", t.groupHome, `${t.shelvesCount(shelvesOn + Number(s.shelfLibrary) + Number(s.shelfStore) + Number(s.shelfPlatinum))} · ${t.capsuleNames[s.capsule]}`)}
        {row("page", t.groupPage, [s.players ? t.playersSection : "", s.hltbShow && hltbSummary ? t.hltbSection : "", s.progressShow ? t.progressLabel : ""].filter(Boolean).join(" · "))}
        {row("look", t.groupLook, obsidiana)}
      </PanelSection>
      <GfnSection />
      <PanelSection title={t.updateSection}>
        <UpdateRows />
      </PanelSection>
    </>
  );
}

// The group that was open stays open while Steam runs (coming back from a dialog, say).
let lastGroup: string | null = null;

// The installed version and one button: update when there is something newer, otherwise look now.
function UpdateRows() {
  const u = useUpdate();
  const status = u.checking
    ? t.updateChecking
    : u.available && u.latest
      ? t.updateFound(u.latest.version)
      : u.failed
        ? t.updateFailed
        : u.latest
          ? t.upToDate
          : undefined;
  return (
    <PanelSectionRow>
      <ButtonItem
        layout="below"
        label={t.versionLine(u.current)}
        description={status}
        disabled={u.checking}
        onClick={() => (u.available ? installUpdate() : checkForUpdate(true))}
      >
        {u.available && u.latest ? t.updateNow(u.latest.version) : t.updateCheck}
      </ButtonItem>
    </PanelSectionRow>
  );
}

// The Obsidiana theme, applied by CSS Loader. Its three options only show while it is on.
function ThemeSection({ status }: { status: ReturnType<typeof useTheme> }) {
  if (!status) return null;
  const theme = status.loader ? status.theme : null;
  const blockedBy = !status.loader ? t.needsLoader : !theme ? t.themeMissing : undefined;
  const on = !!theme?.enabled;
  return (
    <PanelSection title={t.themeSection}>
      <PanelSectionRow>
        <ToggleField
          label={t.themeLabel}
          description={blockedBy ?? t.themeDesc}
          checked={on}
          disabled={!!blockedBy}
          onChange={setThemeEnabled}
        />
      </PanelSectionRow>
      {theme && on && (
        <>
          <PanelSectionRow>
            <DropdownItem
              label={t.colorLabel}
              description={t.colorDesc}
              rgOptions={COLORS.map((c) => ({ data: c, label: t.colorNames[c] }))}
              selectedOption={theme.color}
              onChange={(o) => setThemeOption(COLOR, o.data)}
            />
          </PanelSectionRow>
          <PanelSectionRow>
            <ToggleField
              label={t.largeTextLabel}
              description={t.largeTextDesc}
              checked={theme.largeText}
              onChange={(v) => setThemeOption(TEXT, v ? "Grande" : "Normal")}
            />
          </PanelSectionRow>
          <PanelSectionRow>
            <ToggleField
              label={t.motionLabel}
              description={t.motionDesc}
              checked={theme.motion}
              onChange={(v) => setThemeOption(MOTION, v ? "Yes" : "No")}
            />
          </PanelSectionRow>
        </>
      )}
    </PanelSection>
  );
}

// The GeForce NOW add-on: a switch, and while it is on, the add-on's install or update button and the
// rows the add-on itself brings.
function GfnSection() {
  const s = useSettings();
  const version = useGfnVersion();
  const [said, say] = useState<string | undefined>();
  useAddons(); // the add-on's own rows come when it registers
  const Rows = allAddons().find((a) => a.id === "geforcenow")?.Settings;
  return (
    <PanelSection title={t.gfnSection}>
      <PanelSectionRow>
        <ToggleField label={t.gfnLabel} description={t.gfnDesc} checked={s.geforceNow} onChange={(v) => setSetting("geforceNow", v)} />
      </PanelSectionRow>
      {s.geforceNow && (
        <PanelSectionRow>
          <ButtonItem
            layout="below"
            description={said ?? (version ? t.gfnInstalled(version) : t.gfnNotInstalled)}
            onClick={() =>
              installGfn().then((r) => say(r === "asked" ? t.gfnAsked : r === "none" ? t.gfnUpToDate : t.gfnFailed))
            }
          >
            {version ? t.gfnUpdate : t.gfnInstall}
          </ButtonItem>
        </PanelSectionRow>
      )}
      {s.geforceNow && (
        <PanelSectionRow>
          <ToggleField label={t.gfnPlayLabel} description={t.gfnPlayDesc} checked={s.gfnPlay} onChange={(v) => setSetting("gfnPlay", v)} />
        </PanelSectionRow>
      )}
      {s.geforceNow && Rows && (
        <Guard name="GeForce NOW settings">
          <Rows />
        </Guard>
      )}
    </PanelSection>
  );
}
