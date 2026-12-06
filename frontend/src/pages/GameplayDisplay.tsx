import { Navigate, useNavigate } from "react-router";

function GameplayDisplay(){
    const navigate = useNavigate();
    return(
        <div>
            <h1>Gameplay Display</h1>
            <button onClick={() => navigate("/")}>
                Save and Sign Out
            </button>
        </div>
    )
}

export default GameplayDisplay;