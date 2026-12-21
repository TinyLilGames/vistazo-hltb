import { ButtonItem, Field, ModalRoot, PanelSection, PanelSectionRow, SliderField, showModal } from "@decky/ui";
import { useState } from "react";
import { ACCENTS, hsvHex, hsvOf, setAccent } from "./accent";
import { t } from "./i18n";

// A colour of the player's own for one game: hue, saturation and brightness on three sliders, a swatch
// that shows the result as it moves. The sliders stop short of colours too dull or dark to show on the page.
function Picker({ start, onSave, onClose }: { start: string; onSave: (c: string) => void; onClose: () => void }) {
  const [h0, s0, v0] = hsvOf(start);
  const [h, setH] = useState(Math.round(h0));
  const [s, setS] = useState(Math.round(Math.min(1, Math.max(0.25, s0)) * 100));
  const [v, setV] = useState(Math.round(Math.min(1, Math.max(0.5, v0)) * 100));
  const color = hsvHex(h, s / 100, v / 100);
  const slider = (label: string, value: number, min: number, max: number, set: (n: number) => void) => (
    <PanelSectionRow>
      <SliderField label={label} value={value} min={min} max={max} step={1} showValue={false} onChange={set} />
    </PanelSectionRow>
  );
  return (
    <ModalRoot onCancel={onClose} closeModal={onClose}>
      <PanelSection title={t.accentCustom}>
        <PanelSectionRow>
          <Field label={color.toUpperCase()} bottomSeparator="none">
            <div style={{ width: 120, height: 28, borderRadius: 8, background: color }} />
          </Field>
        </PanelSectionRow>
        {slider(t.accentHue, h, 0, 359, setH)}
        {slider(t.accentSat, s, 25, 100, setS)}
        {slider(t.accentBright, v, 50, 100, setV)}
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={() => (onSave(color), onClose())}>
            {t.accentSave}
          </ButtonItem>
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={onClose}>
            {t.accentCancel}
          </ButtonItem>
        </PanelSectionRow>
      </PanelSection>
    </ModalRoot>
  );
}

export function pickCustomColor(appid: number, current: string | null, target?: EventTarget) {
  const modal = showModal(
    <Picker start={current ?? ACCENTS[2]} onSave={(c) => setAccent(appid, c)} onClose={() => modal.Close()} />,
    target,
  );
}
