import { Navigate, useNavigate } from "react-router";

function CreateGame() {
    const navigate = useNavigate();
    return (
        <div>
            <h1>Create a New Game</h1>
            <p>Configure your adventure here.</p>
            <button onClick={() => navigate("/displaygameplay")}>
                Start Game
            </button>
        </div>
    );
}

export default CreateGame;