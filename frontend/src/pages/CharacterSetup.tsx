import { Navigate, useNavigate } from "react-router";

function CharacterSetup(){
    const navigate = useNavigate();
    return(
        <div>
            <h1>Character Setup</h1>
            <button onClick={() => navigate("/playergameplay")}>
                Join Campaign
            </button>
        </div>
    )
}

export default CharacterSetup;