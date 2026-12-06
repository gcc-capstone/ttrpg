import { Navigate, useNavigate } from "react-router";

function JoinGame(){
    const navigate = useNavigate();
    return(
        <div>
            <h1>Join Game</h1>
            <button onClick={() => navigate("/playergameplay")}>
                Rejoin Campaign
            </button>
            <button onClick={() => navigate("/charactersetup")}>
                Create New Player
            </button>
        </div>
    )
}

export default JoinGame;