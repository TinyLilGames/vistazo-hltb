import { ButtonItem, DropdownItem, PanelSection, PanelSectionRow, SliderField, ToggleField } from "@decky/ui";
import { t } from "./i18n";
import { clearHltbCache } from "./hltb";
import { clearPlayerCache } from "./players";
import { DEFAULT_SETTINGS, PLAYER_ICONS, Settings, setSetting, setSettings, useSettings } from "./settings";

// The options of the two plugins behind the game page's box, as each one has them: HLTB for Deck's
// (which times to show, the details button, the appearance) and PlayCount's (icon, animation, size,
// text, corners, colours). They live in Vistazo's own settings.
type Flag = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];

export function HltbSettings() {
  const s = useSettings();
  const toggle = (key: Flag, label: string, description: string) => (
    <PanelSectionRow>
      <ToggleField label={label} description={description} checked={s[key]} onChange={(v) => setSetting(key, v)} />
    </PanelSectionRow>
  );
  return (
    <>
      <PanelSection title={t.hltbSection}>
        {toggle("hltbMain", t.hltbMain, t.hltbMainDesc)}
        {toggle("hltbMainPlus", t.hltbMainPlus, t.hltbMainPlusDesc)}
        {toggle("hltbComplete", t.hltbComplete, t.hltbCompleteDesc)}
        {toggle("hltbAllStyles", t.hltbAllStyles, t.hltbAllStylesDesc)}
        {toggle("hltbDetails", t.hltbDetailsLabel, t.hltbDetailsDesc)}
        {toggle("hltbCustom", t.hltbCustomLabel, t.hltbCustomDesc)}
        {s.hltbCustom && (
          <>
            {toggle("hltbTextShadow", t.hltbShadowLabel, t.hltbShadowDesc)}
            <PanelSectionRow>
              <SliderField
                label={t.hltbScaleLabel}
                description={t.hltbScaleDesc}
                value={s.hltbTextScale}
                min={75}
                max={150}
                step={5}
                showValue
                valueSuffix="%"
                resetValue={100}
                onChange={(v: number) => setSetting("hltbTextScale", v)}
              />
            </PanelSectionRow>
            <PanelSectionRow>
              <ButtonItem
                layout="below"
                onClick={() => setSettings({ hltbCustom: false, hltbTextShadow: false, hltbTextScale: 100 })}
              >
                {t.hltbResetLook}
              </ButtonItem>
            </PanelSectionRow>
          </>
        )}
      </PanelSection>
      <PanelSection title={t.hltbMisc}>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={clearHltbCache}>
            {t.clearCache}
          </ButtonItem>
        </PanelSectionRow>
      </PanelSection>
    </>
  );
}

// PlayCount's palette, picked with a slider as in that plugin.
const PALETTE = ["#4B9EEA", "#4CAF50", "#9C27B0", "#F44336", "#FF9800", "#009688", "#E91E63", "#FFD700", "#00BCD4", "#FFFFFF", "#000000"];
function ColorSlider({ label, value, onChange }: { label: string; value: string; onChange: (hex: string) => void }) {
  const index = Math.max(0, PALETTE.findIndex((c) => c.toLowerCase() === value.toLowerCase()));
  return (
    <SliderField
      label={`${label}: ${t.paletteNames[PALETTE[index]] ?? ""}`}
      value={index}
      min={0}
      max={PALETTE.length - 1}
      step={1}
      notchCount={PALETTE.length}
      notchLabels={[
        { notchIndex: 0, label: "" },
        { notchIndex: PALETTE.length - 1, label: "" },
      ]}
      showValue={false}
      onChange={(i: number) => PALETTE[i] && onChange(PALETTE[i])}
    />
  );
}

const SIZE_NOTCHES = () => [
  { notchIndex: 0, label: t.sizeSmall },
  { notchIndex: 4, label: t.sizeDefault },
  { notchIndex: 8, label: t.sizeLarge },
];

export function PlayersSettings() {
  const s = useSettings();
  const toggle = (key: Flag, label: string, description: string) => (
    <PanelSectionRow>
      <ToggleField label={label} description={description} checked={s[key]} onChange={(v) => setSetting(key, v)} />
    </PanelSectionRow>
  );
  const reset = () => {
    const d = DEFAULT_SETTINGS();
    setSettings({
      players: d.players, playersIcon: d.playersIcon, playersAnimate: d.playersAnimate, playersSize: d.playersSize,
      playersHideOnline: d.playersHideOnline, playersRounded: d.playersRounded, playersCustomColors: d.playersCustomColors,
      playersBadgeColor: d.playersBadgeColor, playersTextColor: d.playersTextColor, playersIconColor: d.playersIconColor,
    });
  };
  return (
    <>
      <PanelSection title={t.playersSection}>
        {toggle("players", t.playersShowLabel, t.playersShowDesc)}
        {s.players && (
          <>
            <PanelSectionRow>
              <DropdownItem
                label={t.playersIconLabel}
                description={t.playersIconDesc}
                rgOptions={PLAYER_ICONS.map((i) => ({ data: i, label: t.playersIconNames[i] }))}
                selectedOption={s.playersIcon}
                onChange={(o) => setSetting("playersIcon", o.data)}
              />
            </PanelSectionRow>
            {toggle("playersAnimate", t.playersAnimateLabel, t.playersAnimateDesc)}
            <PanelSectionRow>
              <SliderField
                label={t.playersSizeLabel}
                description={t.playersSizeDesc}
                value={s.playersSize}
                min={0.7}
                max={1.5}
                step={0.1}
                showValue
                notchLabels={SIZE_NOTCHES()}
                onChange={(v: number) => setSetting("playersSize", Math.round(v * 10) / 10)}
              />
            </PanelSectionRow>
            {toggle("playersHideOnline", t.playersHideOnlineLabel, t.playersHideOnlineDesc)}
            {toggle("playersRounded", t.playersRoundedLabel, t.playersRoundedDesc)}
          </>
        )}
      </PanelSection>
      {s.players && (
        <PanelSection title={t.playersColorsSection}>
          {toggle("playersCustomColors", t.playersCustomLabel, t.playersCustomDesc)}
          {s.playersCustomColors && (
            <>
              <PanelSectionRow>
                <ColorSlider label={t.playersBadgeColor} value={s.playersBadgeColor} onChange={(c) => setSetting("playersBadgeColor", c)} />
              </PanelSectionRow>
              <PanelSectionRow>
                <ColorSlider label={t.playersTextColor} value={s.playersTextColor} onChange={(c) => setSetting("playersTextColor", c)} />
              </PanelSectionRow>
              <PanelSectionRow>
                <ColorSlider label={t.playersIconColor} value={s.playersIconColor} onChange={(c) => setSetting("playersIconColor", c)} />
              </PanelSectionRow>
            </>
          )}
        </PanelSection>
      )}
      <PanelSection title={t.playersResetCache}>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={clearPlayerCache}>
            {t.clearCache}
          </ButtonItem>
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={reset}>
            {t.playersResetSettings}
          </ButtonItem>
        </PanelSectionRow>
      </PanelSection>
    </>
  );
}

// Where each block sits in the box: across (0 left, 100 right) and down (0 top, 100 bottom). They stay inside.
export function LayoutSettings() {
  const s = useSettings();
  const slider = (key: "playersX" | "playersY" | "hltbX" | "hltbY" | "statsX" | "statsY", label: string, desc: string) => (
    <PanelSectionRow>
      <SliderField
        label={label}
        description={desc}
        value={s[key]}
        min={0}
        max={100}
        step={2}
        showValue
        valueSuffix="%"
        resetValue={DEFAULT_SETTINGS()[key]}
        onChange={(v: number) => setSetting(key, Math.round(v))}
      />
    </PanelSectionRow>
  );
  return (
    <>
      <PanelSection title={t.playersSection}>
        {slider("playersX", t.layoutAcross, t.layoutAcrossDesc)}
        {slider("playersY", t.layoutDown, t.layoutDownDesc)}
      </PanelSection>
      <PanelSection title={t.hltbSection}>
        {slider("hltbX", t.layoutAcross, t.layoutAcrossDesc)}
        {slider("hltbY", t.layoutDown, t.layoutDownDesc)}
      </PanelSection>
      <PanelSection title={t.layoutStats}>
        {slider("statsX", t.layoutAcross, t.layoutAcrossDesc)}
        {slider("statsY", t.layoutDown, t.layoutDownDesc)}
      </PanelSection>
      <PanelSection>
        <PanelSectionRow>
          <ButtonItem
            layout="below"
            onClick={() => {
              const d = DEFAULT_SETTINGS();
              setSettings({ playersX: d.playersX, playersY: d.playersY, hltbX: d.hltbX, hltbY: d.hltbY, statsX: d.statsX, statsY: d.statsY });
            }}
          >
            {t.layoutReset}
          </ButtonItem>
        </PanelSectionRow>
      </PanelSection>
    </>
  );
}
