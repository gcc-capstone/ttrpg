import { useState } from "react";
import { useNavigate } from "react-router";

import { initialSettings } from "../components/game-creation/GameSettings";
import type { GameSettings } from "../components/game-creation/GameSettings";
import { useGlobalStore } from "../session/GlobalStore";
import type { Scenario } from "../session/GlobalStore";

import GameNameStep from "../components/game-creation/steps/GameNameStep";
import ThreatStep from "../components/game-creation/steps/ThreatStep";
import PlayersStep from "../components/game-creation/steps/PlayersStep";
import GameLengthStep from "../components/game-creation/steps/GameLengthStep";
import DifficultyStep from "../components/game-creation/steps/DifficultyStep";
import MaturityStep from "../components/game-creation/steps/MaturityStep";
import ToneStep from "../components/game-creation/steps/ToneStep";
import ReviewStep from "../components/game-creation/steps/ReviewStep";

import "../components/game-creation/CreateGame.css";

const LAST_STEP = 7;

// The wizard's settings, in the shape the shared session state uses.
function toScenario(settings: GameSettings): Scenario {
  return {
    gameName: settings.gameName.trim(),
    threat: settings.threat,
    goal: settings.goal,
    objectItem: settings.objectItem,
    consequence: settings.consequence,
    notes: "",
    tone: settings.tone.trim(),
    playerCount: settings.playerCount,
    maturity: settings.maturity,
    difficulty: settings.difficulty,
    gameLength: settings.gameLength,
  };
}

export default function CreateGame() {
  const navigate = useNavigate();
  const { createHost } = useGlobalStore();

  const [step, setStep] = useState(0);
  const [settings, setSettings] = useState<GameSettings>(initialSettings);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const updateSetting = (key: string, value: string | number) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const canContinue = () => {
    if (step === 0) {
      return settings.gameName.trim() !== "";
    }

    if (step === 1) {
      return (
        settings.threat !== "" &&
        settings.goal !== "" &&
        settings.objectItem !== "" &&
        settings.consequence !== ""
      );
    }

    return true;
  };

  // Creates the room on the Cloudflare relay, connects as host, and starts
  // the session with these settings already in the shared state.
  const createGame = async () => {
    setBusy(true);
    setError("");

    try {
      await createHost(settings.gameName.trim(), { scenario: toScenario(settings) });
      navigate("/displaygameplay");
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <GameNameStep
            gameName={settings.gameName}
            setGameName={(value) => updateSetting("gameName", value)}
          />
        );

      case 1:
        return (
          <ThreatStep
            threat={settings.threat}
            goal={settings.goal}
            objectItem={settings.objectItem}
            consequence={settings.consequence}
            updateSetting={updateSetting}
          />
        );

      case 2:
        return (
          <PlayersStep
            playerCount={settings.playerCount}
            setPlayerCount={(value) => updateSetting("playerCount", value)}
          />
        );

      case 3:
        return (
          <GameLengthStep
            gameLength={settings.gameLength}
            updateSetting={updateSetting}
          />
        );

      case 4:
        return (
          <DifficultyStep
            difficulty={settings.difficulty}
            updateSetting={updateSetting}
          />
        );

      case 5:
        return (
          <MaturityStep
            maturity={settings.maturity}
            updateSetting={updateSetting}
          />
        );

      case 6:
        return <ToneStep tone={settings.tone} updateSetting={updateSetting} />;

      case LAST_STEP:
        return <ReviewStep settings={settings} />;

      default:
        return null;
    }
  };

  return (
    <div className="create-game-page">
      <button
        className="lobby-button"
        onClick={() => navigate("/")}
        disabled={busy}
      >
        ← Back to Lobby
      </button>

      <h1>Create a Game</h1>

      <div className="progress-container">
        <div
          className="progress-bar"
          style={{
            width: `${((step + 1) / (LAST_STEP + 1)) * 100}%`,
          }}
        />
      </div>

      <div className="step-indicator">
        Step {step + 1} of {LAST_STEP + 1}
      </div>

      {renderStep()}

      {error && (
        <p className="create-error" role="alert">
          {error}
        </p>
      )}

      <div className="navigation-buttons">
        <button
          className="nav-button"
          onClick={() => setStep((previous) => previous - 1)}
          disabled={step === 0 || busy}
        >
          Back
        </button>

        {step < LAST_STEP ? (
          <button
            className="nav-button primary"
            onClick={() => setStep((previous) => previous + 1)}
            disabled={!canContinue()}
          >
            {step === LAST_STEP - 1 ? "Review Game" : "Next"}
          </button>
        ) : (
          <button
            className="nav-button primary"
            onClick={createGame}
            disabled={busy}
          >
            {busy ? "Creating…" : "Create Game"}
          </button>
        )}
      </div>
    </div>
  );
}