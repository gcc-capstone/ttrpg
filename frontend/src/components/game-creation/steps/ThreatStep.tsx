import OptionGrid from "../OptionGrid";

type Props = {
  threat: string;
  goal: string;
  objectItem: string;
  consequence: string;
  updateSetting: (key: string, value: string | number) => void;
};

const THREATS = [
  "Zorgon the Conqueror",
  "The Hive Armada",
  "Rogue Captain",
  "Space Pirates",
  "Cyber Zombies",
  "Alien Brain Worms",
];

const GOALS = [
  "Destroy / Corrupt",
  "Steal / Capture",
  "Bond with",
  "Protect / Empower",
  "Build / Synthesize",
  "Pacify / Occupy",
];

const OBJECTS = [
  "Space Pirate King/Queen",
  "Void Crystals",
  "Star Dreadnought",
  "Quantum Tunnel",
  "Ancient Space Ruin",
  "Alien Artifact",
];

const CONSEQUENCES = [
  "Destroy a solar system",
  "Reverse Time",
  "Enslave a planet",
  "Start a war / invasion",
  "Rip a hole in reality",
  "Fix Everything",
];

export default function ThreatStep({
  threat,
  goal,
  objectItem,
  consequence,
  updateSetting,
}: Props) {
  return (
    <div className="step-content">
      <h2>Create Your Threat</h2>
      <p>Choose the details of the central threat in your game.</p>

      <div className="threat-grid">
        <div className="setting-card">
          <h3>A THREAT...</h3>
          <OptionGrid
            options={THREATS}
            selected={threat}
            onSelect={(v) => updateSetting("threat", String(v))}
          />
        </div>

        <div className="setting-card">
          <h3>WANTS TO...</h3>
          <OptionGrid
            options={GOALS}
            selected={goal}
            onSelect={(v) => updateSetting("goal", String(v))}
          />
        </div>

        <div className="setting-card">
          <h3>THE...</h3>
          <OptionGrid
            options={OBJECTS}
            selected={objectItem}
            onSelect={(v) => updateSetting("objectItem", String(v))}
          />
        </div>

        <div className="setting-card">
          <h3>WHICH WILL...</h3>
          <OptionGrid
            options={CONSEQUENCES}
            selected={consequence}
            onSelect={(v) => updateSetting("consequence", String(v))}
          />
        </div>
      </div>
    </div>
  );
}