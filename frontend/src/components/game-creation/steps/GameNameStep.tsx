type Props = {
  gameName: string;
  setGameName: (value: string) => void;
};

export default function GameNameStep({
  gameName,
  setGameName,
}: Props) {
  return (
    <div className="step-content">
      <h2>Name Your Game</h2>
      <p>Give your adventure a name.</p>

      <input
        className="game-input"
        type="text"
        placeholder="Enter game name..."
        value={gameName}
        onChange={(e) => setGameName(e.target.value)}
      />
    </div>
  );
}