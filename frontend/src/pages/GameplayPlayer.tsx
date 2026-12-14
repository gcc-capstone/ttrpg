import { useNavigate } from "react-router";
import SessionPanel from "../session/SessionPanel";

function GameplayPlayer(){
    const navigate = useNavigate();
    return(
        <div>
            <h1>Join Game</h1>
            <button onClick={() => navigate("/")}>
                Logout
            </button>
            <SessionPanel />
        </div>
    );
}

export default GameplayPlayer;