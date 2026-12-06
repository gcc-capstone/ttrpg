import { BrowserRouter, Routes, Route } from "react-router";
import Home from "./pages/Home";
import CreateGame from "./pages/CreateGame";
import LoadGame from "./pages/LoadGame";
import JoinGame from "./pages/JoinGame";
import GameplayPlayer from "./pages/GameplayPlayer";
import GameplayDisplay from "./pages/GameplayDisplay";
import CharacterSetup from "./pages/CharacterSetup";

function App() {

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/create" element={<CreateGame />} />
                <Route path="/loadgame" element={<LoadGame />} />
                <Route path="/join" element={<JoinGame />} />
                <Route path="/playergameplay" element={<GameplayPlayer />} />
                <Route path="/displaygameplay" element={<GameplayDisplay />} />
                <Route path="/charactersetup" element={<CharacterSetup />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;

