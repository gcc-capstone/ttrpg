import { useState } from "react";
import { useNavigate } from "react-router";
import { useGlobalStore } from "../session/GlobalStore";

function CreateGame() {
    const navigate = useNavigate();
    const { createHost } = useGlobalStore();
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const handleStart = async () => {
        if (!name.trim()) {
            setError("Please enter a name for the game.");
            return;
        }

        setBusy(true);
        try {
            await createHost(name.trim());
            navigate("/displaygameplay");
        } catch (e) {
            setError((e as Error).message);
            setBusy(false);
        }
    };

    return (
        <div>
            <h1>Create a New Game</h1>
            <p>Configure your adventure here.</p>
            <input
                aria-label="Game name"
                placeholder="Game name"
                value={name}
                onChange={(e) => setName(e.target.value)}
            />
            <button onClick={handleStart} disabled={busy}>
                Start Game
            </button>
            {error && <p role="alert">{error}</p>}
        </div>
    );
}

export default CreateGame;
