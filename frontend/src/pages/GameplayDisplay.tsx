import { useNavigate } from "react-router";
import { useState } from "react";
import { useAIGM } from "../hooks/useAIGM";
import SessionPanel from "../session/SessionPanel";
import ScenarioSummary from "../session/ScenarioSummary";
import { useGlobalStore } from "../session/GlobalStore";
import { saveGame } from "../session/savedGames";

function GameplayDisplay(){

    const navigate = useNavigate();
    const { status, progress, text, error, loadAI, generateAIContent } = useAIGM();
    const [userPrompt, setUserPrompt] = useState<string | null>(null);
    const { scenario, characters, messages } = useGlobalStore();
    const [saveMessage, setSaveMessage] = useState("");

    // Returns true if the game was saved
    const handleSave = () => {
        try {
            const { savedAt } = saveGame(scenario, characters, messages);
            setSaveMessage(`Saved at ${new Date(savedAt).toLocaleTimeString()}`);
            return true;
        } catch {
            setSaveMessage("Could not save the game in this browser.");
            return false;
        }
    };

    const handleSaveAndSignOut = () => {
        if (handleSave()) navigate("/");
    };

    return(
        <main>
            <div>
                <h1>Gameplay Display</h1>
                <button onClick={handleSave}>
                    Save
                </button>
                <button onClick={handleSaveAndSignOut}>
                    Save and Sign Out
                </button>
                {saveMessage && <p role="status">{saveMessage}</p>}

                {(status === "idle" || status === "loading") && (
                    <div>
                        <button onClick = { loadAI } disabled = { status !== "idle" }>
                            { status === "loading" ? `Downloading & Caching Model (${progress}%)...` : "Download Local Model" }
                        </button>

                        { status === 'loading' && ( <progress value = { progress } max = { 100 }/> ) }
                    </div>
                )}
            </div>

            {(status === "ready" || status === "generating") && (
                <div>
                    <input type = "text" value = { userPrompt ? userPrompt : "" } onChange = {(e) => setUserPrompt(e.target.value)}  placeholder = "..."/>

                    <button onClick = { () => generateAIContent(userPrompt, scenario) } disabled = { status === "generating" }>
                        { status === "generating" ? "Generating..." : "Generate Content" }
                    </button>
                </div>
            )}

            {error && ( <div>{ error }</div> )}
        
            {text && ( <section>{ text }</section> )}

            <SessionPanel />
            <ScenarioSummary />
        </main>
    );
}

export default GameplayDisplay;