import { BrowserRouter, Routes, Route } from "react-router";
import Home from "./pages/Home";
import CreateGame from "./pages/CreateGame";

function App() {

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/create" element={<CreateGame />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;

