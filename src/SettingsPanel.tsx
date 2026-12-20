import { t } from "./i18n";
import { ButtonItem, DropdownItem, Field, Focusable, PanelSection, PanelSectionRow, SliderField, ToggleField } from "@decky/ui";
import { useEffect, useRef, useState } from "react";
import { OfferState, installAddon, readAddonList, useAddonList } from "./addonList";
import { allAddons, useAddons } from "./addons";
import { Guard } from "./Guard";
import { KEYBOARD_RADII } from "./extras";
import { AVATARS, CAPSULES, COLORS, Settings, setSetting, useSettings } from "./settings";
import { availableShelves } from "./home/data";
import { checkForUpdate, installUpdate, useUpdate } from "./update";
import { registerDoc, themeStatus } from "./palette";
import { HltbSettings, PlayersSettings } from "./BoxSettings";

// Vistazo's settings, in the quick access menu. Following the Apple, Android and Windows guidelines:
// short labels that name what you get, never repeating the section title; one line that says what
// happens when the switch is on; a setting that depends on another says what it needs.
type Flag = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];

const shelfDesc = (id: string) =>
  id === "installed" ? t.installedDesc : id === "retro" ? t.retroDesc : id.startsWith("addon:") ? t.addonShelfDesc : t.collectionDesc;

export function SettingsPanel() {
  const s = useSettings();
  useAddons(); // their shelves come and go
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
          // The last shelf on stays on: the home always has one to show.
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
      </PanelSection>
    </>
  );
  const look = (
    <>
      <ThemeSection />
      <PanelSection title={t.menuRoundLabel}>
        {toggle("menuRound", t.menuRoundLabel, t.menuRoundDesc)}
        {s.menuRound && (
          <PanelSectionRow>
            <SliderField
              label={t.menuRadiusLabel}
              value={s.menuRadius}
              min={0}
              max={40}
              step={1}
              showValue
              valueSuffix="px"
              resetValue={27}
              onChange={(v: number) => setSetting("menuRadius", Math.round(v))}
            />
          </PanelSectionRow>
        )}
      </PanelSection>
      <PanelSection title={t.extrasSection}>
        {toggle("cleanLaunch", t.cleanLaunchLabel, t.cleanLaunchDesc)}
        {toggle("hideVolume", t.hideVolumeLabel, t.hideVolumeDesc)}
        {toggle("keyboardRound", t.keyboardRoundLabel, t.keyboardRoundDesc)}
        {s.keyboardRound && (
          <PanelSectionRow>
            <DropdownItem
              label={t.keyboardRadiusLabel}
              rgOptions={KEYBOARD_RADII.map((n) => ({ data: n, label: `${n}px` }))}
              selectedOption={s.keyboardRadius}
              onChange={(o) => setSetting("keyboardRadius", o.data)}
            />
          </PanelSectionRow>
        )}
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

  // The settings are a short menu of groups, each opening its own few settings: nothing to scroll
  // through to find one. Each row says in a few words how that group stands now.
  const [group, setGroup] = useState<string | null>(lastGroup);
  const open = (g: string | null) => {
    lastGroup = g;
    setGroup(g);
  };
  const addons = allAddons().filter((a) => a.Settings);
  const addon = group?.startsWith("addon:") ? addons.find((a) => `addon:${a.id}` === group) : undefined;
  const AddonRows = addon?.Settings;
  const body =
    group === "home" ? home : group === "look" ? look : group === "hltb" ? <HltbSettings /> : group === "players" ? <PlayersSettings /> : group === "addons" ? <AddonList /> : addon && AddonRows ? (
      <Guard name={`add-on ${addon.id}`}>
        <AddonRows />
      </Guard>
    ) : null;
  if (body)
    return (
      <Focusable onCancelButton={() => open(null)}>
        <PanelSection>
          <PanelSectionRow>
            <Field focusable highlightOnFocus onActivate={() => open(null)} onClick={() => open(null)} label={`‹  ${t.settingsBack}`} bottomSeparator="none" />
          </PanelSectionRow>
        </PanelSection>
        {body}
      </Focusable>
    );
  const shelvesOn = availableShelves().filter((x) => s.shelves.includes(x.id)).length;
  const obsidiana = s.theme ? `${t.themeShort} · ${t.colorNames[s.color] ?? ""}` : "";
  const lookBits = obsidiana || t.avatarNames[s.avatar];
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
  // Most used first: the home and its look, the one choice on game pages, the add-ons, the version.
  return (
    <>
      <PanelSection>
        {row("home", t.homeSection, t.shelvesCount(shelvesOn))}
        {row("look", t.lookSection, lookBits)}
      </PanelSection>
      <PanelSection title={t.pageSection}>
        {row("hltb", t.hltbSection, [s.hltbMain, s.hltbMainPlus, s.hltbComplete, s.hltbAllStyles].filter(Boolean).length ? [t.hltbMain, t.hltbMainPlus, t.hltbComplete, t.hltbAllStyles].filter((_, i) => [s.hltbMain, s.hltbMainPlus, s.hltbComplete, s.hltbAllStyles][i]).join(" · ") : "")}
        {row("players", t.playersSection, s.players ? t.playersIconNames[s.playersIcon] : "")}
      </PanelSection>
      <PanelSection title={t.updateSection}>
        <UpdateRows />
      </PanelSection>
    </>
  );
}

// The group that was open stays open while Steam runs (coming back from a dialog, say).
let lastGroup: string | null = null;

// The add-ons there are, each with what it is for and one button: install it, or bring it up to
// date. Decky does the installing and asks first; taking one away is done from Decky's own list.
function AddonList() {
  const { offers, failed } = useAddonList();
  if (!offers.length)
    return failed ? (
      <PanelSection title={t.addonsSection}>
        <PanelSectionRow>
          <ButtonItem layout="below" description={t.addonsFailed} onClick={() => readAddonList(true)}>
            {t.updateCheck}
          </ButtonItem>
        </PanelSectionRow>
      </PanelSection>
    ) : null;
  return (
    <PanelSection title={t.addonsSection}>
      {offers.map((o) => (
        <AddonRow key={o.id} offer={o} />
      ))}
    </PanelSection>
  );
}
function AddonRow({ offer }: { offer: OfferState }) {
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const note = offer.tooNew ? t.addonTooNew : said ?? (offer.installed ? `${offer.about} ${t.addonInstalled(offer.installed)}` : offer.about);
  return (
    <PanelSectionRow>
      <ButtonItem
        layout="below"
        label={offer.name}
        description={note}
        disabled={busy || offer.tooNew}
        onClick={() => {
          setBusy(true);
          setSaid(null);
          installAddon(offer).then((r) => {
            setSaid(r === "none" ? t.upToDate : r === "failed" ? t.updateFailed : null);
            setBusy(false);
          });
        }}
      >
        {offer.installed ? t.updateCheck : t.addonInstall}
      </ButtonItem>
    </PanelSectionRow>
  );
}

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

// The colour theme (black and one vivid colour), applied by Vistazo itself. Its options only show while it is on, and the
// last line says which Steam windows it reached (the quick access menu is one of them).
function ThemeSection() {
  const s = useSettings();
  const probe = useRef<HTMLSpanElement>(null);
  const [reached, setReached] = useState<string>("");
  // The quick access menu is its own window: hand its document over so the theme reaches it.
  useEffect(() => registerDoc(probe.current?.ownerDocument), []);
  useEffect(() => {
    if (!s.theme) return setReached("");
    let alive = true;
    const ask = () =>
      Promise.resolve(themeStatus())
        .then((r) => alive && setReached(r.error ? `${t.themeError}: ${r.error}` : r.tabs.length ? r.tabs.join(", ") : `${t.themeNone} (${r.seen.join(", ")})`))
        .catch(() => alive && setReached(t.themeNone));
    ask();
    const again = window.setTimeout(ask, 3000);
    return () => {
      alive = false;
      window.clearTimeout(again);
    };
  }, [s.theme, s.color, s.motion]);
  return (
    <PanelSection title={t.themeSection}>
      <PanelSectionRow>
        <span ref={probe} style={{ display: "none" }} />
        <ToggleField
          label={t.themeLabel}
          description={t.themeDesc}
          checked={s.theme}
          onChange={(v) => setSetting("theme", v)}
        />
      </PanelSectionRow>
      {s.theme && (
        <>
          <PanelSectionRow>
            <DropdownItem
              label={t.colorLabel}
              description={t.colorDesc}
              rgOptions={COLORS.map((c) => ({ data: c, label: t.colorNames[c] }))}
              selectedOption={s.color}
              onChange={(o) => setSetting("color", o.data)}
            />
          </PanelSectionRow>
          <PanelSectionRow>
            <ToggleField
              label={t.motionLabel}
              description={t.motionDesc}
              checked={s.motion}
              onChange={(v) => setSetting("motion", v)}
            />
          </PanelSectionRow>
          <PanelSectionRow>
            <ToggleField
              label={t.whiteTextLabel}
              description={t.whiteTextDesc}
              checked={s.whiteText}
              onChange={(v) => setSetting("whiteText", v)}
            />
          </PanelSectionRow>
          <PanelSectionRow>
            <ToggleField
              label={t.textLargeLabel}
              description={t.textLargeDesc}
              checked={s.textLarge}
              onChange={(v) => setSetting("textLarge", v)}
            />
          </PanelSectionRow>
          {reached && (
            <PanelSectionRow>
              <Field label={t.themeReached} description={reached} bottomSeparator="none" />
            </PanelSectionRow>
          )}
        </>
      )}
    </PanelSection>
  );
}
