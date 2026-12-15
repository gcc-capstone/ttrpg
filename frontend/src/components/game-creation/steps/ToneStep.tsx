type Props = {
  tone: string;
  updateSetting: (key: string, value: string | number) => void;
};

export default function ToneStep({
  tone,
  updateSetting,
}: Props) {
  return (
    <div className="step-content">
      <h2>Describe Your Game's Tone</h2>

      <div className="setting-card">
        <h3>TONE</h3>

        <p>
          Describe the tone or atmosphere you want for your adventure.
        </p>

        <input
          className="game-input"
          type="text"
          placeholder="e.g. Sci-fi comedy, dark and mysterious..."
          value={tone}
          onChange={(e) =>
            updateSetting("tone", e.target.value)
          }
        />
      </div>
    </div>
  );
}