import OptionGrid from "../OptionGrid";

type Props = {
  gameLength: string;
  updateSetting: (key: string, value: string | number) => void;
};

export default function GameLengthStep({
  gameLength,
  updateSetting,
}: Props) {
  return (
    <div className="step-content">
      <h2>Game Length</h2>

      <div className="setting-card">
        <h3>HOW LONG SHOULD YOUR ADVENTURE LAST?</h3>

        <OptionGrid
          options={[
            "One-shot",
            "Short Campaign",
            "Long Campaign",
            "Endless",
          ]}
          selected={gameLength}
          onSelect={(value) =>
            updateSetting("gameLength", String(value))
          }
        />
      </div>
    </div>
  );
}