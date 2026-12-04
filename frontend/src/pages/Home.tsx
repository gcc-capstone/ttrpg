import { useNavigate } from "react-router";

function Home() {
    const navigate = useNavigate();

    return (
        <div>
            <h1>GMPC</h1>
            <button onClick={() => navigate("/create")}>
                Create Game
            </button>
        </div>
    );
}

export default Home;