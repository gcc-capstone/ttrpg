import { Navigate, useNavigate } from "react-router";

function GameplayPlayer(){
    const navigate = useNavigate();
    return(
        <div>
            <h1>Join Game</h1>
            <button onClick={() => navigate("/")}>
                Logout
            </button>
        </div>
    )
}

export default GameplayPlayer;