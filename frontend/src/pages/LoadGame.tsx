import { Navigate, useNavigate } from "react-router";

function LoadGame(){
    const navigate = useNavigate();

    return(
        <div>
            <h1>Load Game</h1>
            <button onClick={()=> navigate("/displaygameplay")}>
                Countinue from last saved
            </button>
        </div>
    )
}

export default LoadGame;