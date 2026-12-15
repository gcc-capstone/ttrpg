import OptionGrid from "../OptionGrid";

type Props = {
  playerCount: number;
  setPlayerCount: (value: number) => void;
};

export default function PlayersStep({
  playerCount,
  setPlayerCount,
}: Props) {
  return (
    <div className="step-content">
      <h2>Number of Players</h2>
      <p>How many players will participate in this adventure?</p>

      <OptionGrid
        options={[1, 2, 3, 4, 5, 6]}
        selected={playerCount}
        onSelect={(v) => setPlayerCount(Number(v))}
      />

      <p className="player-count">
        {playerCount} {playerCount === 1 ? "Player" : "Players"}
      </p>
    </div>
  );
}