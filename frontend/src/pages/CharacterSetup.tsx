import { useNavigate } from "react-router";
import React, { useState } from "react";
import { CLASS_AREA, Hexagon, HexGrid } from "../components/CharacterSetupComponents.tsx"

type Step = "role" | "style" | "summary";
import /*React,*/ { useState } from "react";
import { CLASS_AREA, Hexagon } from "../components/CharacterSetupComponents.tsx"
import { useGlobalStore } from "../session/GlobalStore";

function CharacterSetup(){

const navigate = useNavigate();
const { addCharacter } = useGlobalStore();

const ROLES = ["Soldier", "Doctor", "Envoy", "Engineer", "Explorer", "Pilot", "Scientist"];

const STYLES = ["Alien", "Android", "Dangerous", "Heroic", "Hot-Shot", "Intrepid", "Savvy"];

const theme = {
        borderBackground:"linear-gradient(270deg, #ff6b6b 0%, #c92a2a 100%)",
        innerBackground:"radial-gradient(circle at center, #5c1919 0%, #240707 100%)",
        textColor:"#ffd6d6",
        textShadow:"0 0 12px rgba(255, 107, 107, 0.85)",
}

function CharacterSetup(){

    const navigate = useNavigate();

    const [step, setStep] = useState<Step>("role");

    const [character, setCharacter] = useState({
        name: "",
        charStyle: "",
        class: "",
        number: 2,
        background: "",
    });
    return(
            <CLASS_AREA background = "radial-gradient(ellipse at center, #0c3a5e 0%, #04121f 100%)">
                {step === "role" && (
                    <>
                        <h1> Select Role </h1>
                        <HexGrid>
                            {ROLES.map((role) => (
                                <Hexagon
                                key={role}
                                {...theme}
                                onClick={() => {
                                    setCharacter((prev) => ({ ...prev, class: role}))
                                    setStep("style");
                                }}
                                >
                                    {role}
                                </Hexagon>
                            ))}
                        </HexGrid>
                    </>
                )}
                {step === "style" && (
                    <>
                        <h1> Select Style </h1>
                        <HexGrid>
                            {STYLES.map((style) => (
                                <Hexagon
                                key={style}
                                {...theme}
                                onClick={() => {
                                    setCharacter((prev) => ({ ...prev, charStyle: style}))
                                    setStep("summary");
                                }}
                                >
                                    {style}
                                </Hexagon>
                            ))}
                            <Hexagon onClick={() => setStep("role")}> Back </Hexagon>
                        </HexGrid>
                    </>
                )}
                {step === "summary" && (
                    <>
                        <h1>Character Setup</h1>           
                        <div style={styles.centerHex}> {character.name} {character.class} {character.charStyle}</div>
                        <Hexagon width={200} onClick={() => navigate("/playergameplay")}> Join Campaign </Hexagon> 
                    </>
                )}
            </CLASS_AREA>
        <CLASS_AREA>
            <h1>Character Setup</h1>            
            <div> {character.name} {character.class} {character.style}</div>
            <button onClick={() => { addCharacter(character); navigate("/playergameplay"); }}>
                Join Campaign
            </button>
        </CLASS_AREA>
    );
}

const styles: Record<string, React.CSSProperties> = {
    centerHex: {
        justifyItems: "end",

    },
} 

export default CharacterSetup;