import { t } from "./i18n";

// A small reminder in the corner of the game page: which bumper goes to Steam's own tabs (the activity
// feed, guides, screenshots), and which one comes back. Nothing in it takes focus, and a finger or the
// pointer goes through it. It fades in with the page it belongs to.
const CSS = `
.vz-hint {
  position: fixed;
  top: 58px;
  right: 28px;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px 5px 6px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.55);
  color: rgba(255, 255, 255, 0.85);
  font-size: 13px;
  font-weight: 600;
  pointer-events: none;
  animation: vz-hint-in 0.25s ease-out both;
}
.vz-hint-key {
  min-width: 26px;
  padding: 1px 7px;
  border-radius: 7px;
  border: 1.5px solid rgba(255, 255, 255, 0.75);
  text-align: center;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.02em;
}
@keyframes vz-hint-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .vz-hint { animation: none; } }
`;

export function BumperHint({ steam }: { steam: boolean }) {
  return (
    <div className="vz-hint" key={steam ? "back" : "more"}>
      <style>{CSS}</style>
      <span className="vz-hint-key">{steam ? "L1" : "R1"}</span>
      <span>{steam ? t.hintBack : t.hintMore}</span>
    </div>
  );
}
