import type { GameSettings } from "../GameSettings";

type Props = {
  settings: GameSettings;
};

export default function ReviewStep({ settings }: Props) {
  const rows = [
    ["Game Name", settings.gameName],
    ["Threat", settings.threat],
    ["Wants To", settings.goal],
    ["Object", settings.objectItem],
    ["Consequence", settings.consequence],
    ["Players", settings.playerCount],
    ["Game Length", settings.gameLength],
    ["Difficulty", settings.difficulty],
    ["Maturity", settings.maturity],
    ["Tone", settings.tone || "Not specified"],
  ];

  return (
    <div className="step-content">
      <h2>Review Your Game</h2>
      <p>Make sure everything looks right before creating your game.</p>

      <div className="review-card">
        {rows.map(([label, value]) => (
          <div className="review-row" key={label}>
            <strong>{label}</strong>
            <span>{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}