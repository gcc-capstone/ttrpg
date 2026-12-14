import { useState } from "react";
import { useNavigate } from "react-router";
import { useGlobalStore } from "../session/GlobalStore";

function JoinGame(){
    const navigate = useNavigate();
    const { joinHostByCode } = useGlobalStore();
    const [code, setCode] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const joinThenGoTo = async (page: string) => {
        setBusy(true);
        try {
            await joinHostByCode(code);
            navigate(page);
        } catch (e) {
            setError((e as Error).message);
            setBusy(false);
        }
    };

    return(
        <div>
            <h1>Join Game</h1>
            <input
                aria-label="Join code"
                placeholder="Join code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
            />
            <button onClick={() => joinThenGoTo("/playergameplay")} disabled={busy}>
                Rejoin Campaign
            </button>
            <button onClick={() => joinThenGoTo("/charactersetup")} disabled={busy}>
                Create New Player
            </button>
            {error && <p role="alert">{error}</p>}
        </div>
    );
}

export default JoinGame;
