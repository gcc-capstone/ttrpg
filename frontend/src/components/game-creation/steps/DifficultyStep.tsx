import OptionGrid from "../OptionGrid";

type Props = {
  difficulty: string;
  updateSetting: (key: string, value: string | number) => void;
};

export default function DifficultyStep({
  difficulty,
  updateSetting,
}: Props) {
  return (
    <div className="step-content">
      <h2>Choose Your Difficulty</h2>

      <div className="setting-card">
        <h3>DIFFICULTY</h3>

        <OptionGrid
          options={["Easy", "Normal", "Hard", "Deadly"]}
          selected={difficulty}
          onSelect={(value) =>
            updateSetting("difficulty", String(value))
          }
        />
      </div>
    </div>
  );
}