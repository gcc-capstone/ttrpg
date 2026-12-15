import OptionGrid from "../OptionGrid";

type Props = {
  maturity: string;
  updateSetting: (key: string, value: string | number) => void;
};

export default function MaturityStep({
  maturity,
  updateSetting,
}: Props) {
  return (
    <div className="step-content">
      <h2>Choose Your Maturity Level</h2>

      <div className="setting-card">
        <h3>MATURITY</h3>

        <OptionGrid
          options={["Family Friendly", "Teen", "Mature"]}
          selected={maturity}
          onSelect={(value) =>
            updateSetting("maturity", String(value))
          }
        />
      </div>
    </div>
  );
}