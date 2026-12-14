import { useNavigate } from "react-router";
import /*React,*/ { useState } from "react";
import { CLASS_AREA, Hexagon } from "../components/CharacterSetupComponents.tsx"
import { useGlobalStore } from "../session/GlobalStore";

function CharacterSetup(){

const navigate = useNavigate();
const { addCharacter } = useGlobalStore();

const [roleName, setRoleName] = useState(false);

const [styleName, setStyleName] = useState(false);

const theme = {
    width: 120,
    borderBackground:"linear-gradient(270deg, #ff6b6b 0%, #c92a2a 100%)",
    innerBackground:"radial-gradient(circle at center, #5c1919 0%, #240707 100%)",
    textColor:"#ffd6d6",
    textShadow:"0 0 12px rgba(255, 107, 107, 0.85)",
}

const ROLES = ["Soldier", "Doctor", "Envoy", "Engineer", "Explorer", "Pilot", "Scientist"];

const STYLES = ["Alien", "Android", "Dangerous", "Heroic", "Hot-Shot", "Intrepid", "Savvy"];

const [character, setCharacter] = useState({
    name: "",
    style: "",
    class: "",
    number: 2,
    background: "",
});
    if(!roleName){
        return(
            <CLASS_AREA background = "radial-gradient(ellipse at center, #0c3a5e 0%, #04121f 100%)">
                    <h1> Select Role </h1>
                    {ROLES.map((role) => (
                        <Hexagon
                        key={role}
                        {...theme}
                        onClick={() => {
                            setCharacter((prev) => ({ ...prev, class: role}))
                            setRoleName(true);
                        }}
                        >
                            {role}
                        </Hexagon>
                    ))}
            </CLASS_AREA>
            
        )
    }

    if(!styleName){
        return(
            <CLASS_AREA>
                    <h1> Select Style </h1>
                    {STYLES.map((style) => (
                        <Hexagon
                        key={style}
                        {...theme}
                        onClick={() => {
                            setCharacter((prev) => ({ ...prev, style: style}))
                            setStyleName(true);
                        }}
                        >
                            {style}
                        </Hexagon>
                    ))}
            </CLASS_AREA>
        )
    }
    return(
        <CLASS_AREA>
            <h1>Character Setup</h1>            
            <div> {character.name} {character.class} {character.style}</div>
            <button onClick={() => { addCharacter(character); navigate("/playergameplay"); }}>
                Join Campaign
            </button>
        </CLASS_AREA>
    );
}

export default CharacterSetup;