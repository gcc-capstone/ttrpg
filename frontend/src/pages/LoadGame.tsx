import { useState } from "react";
import { useNavigate } from "react-router";
import { useGlobalStore } from "../session/GlobalStore";
import { loadSavedGame } from "../session/savedGames";

function LoadGame() {
    const navigate = useNavigate();
    const { createHost } = useGlobalStore();
    const [saved] = useState(loadSavedGame);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    // A saved game starts a new room (new join code) with the saved state
    const handleContinue = async () => {
        if (!saved) return;

        setBusy(true);
        setError("");
        try {
            await createHost(saved.scenario.gameName || "Untitled game", {
                scenario: saved.scenario,
                characters: saved.players,
                messages: saved.messages,
            });
            navigate("/displaygameplay");
        } catch (e) {
            setError((e as Error).message);
            setBusy(false);
        }
    };

    return (
        <div>
            <h1>Load Game</h1>
            <button onClick={() => navigate("/")} disabled={busy}>
                Back to Lobby
            </button>

            {saved ? (
                <section>
                    <h2>{saved.scenario.gameName || "Untitled game"}</h2>
                    <p>
                        Saved {new Date(saved.savedAt).toLocaleString()} ·{" "}
                        {saved.players.length} {saved.players.length === 1 ? "player" : "players"}
                    </p>
                    <button onClick={handleContinue} disabled={busy}>
                        {busy ? "Starting…" : "Continue"}
                    </button>
                </section>
            ) : (
                <p>No saved game found in this browser.</p>
            )}

            {error && <p role="alert">{error}</p>}
        </div>
    );
}

export default LoadGame;