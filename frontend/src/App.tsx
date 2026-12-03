import { useState } from "react";
import CreateGame from "./pages/CreateGame";

function App() {
    const [creating, setCreating] = useState(false);

    if (creating) {
        return <CreateGame />;
    }

    return (
        <button onClick={() => setCreating(true)}>
            Create Game
        </button>
    );
}

export default App;
