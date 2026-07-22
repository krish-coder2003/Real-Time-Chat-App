import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import Register from "./components/Register";
import ChatBox from "./components/ChatBox";
import "./App.css";

function App() {
  return (
    <div className="app-layout">
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/chat" element={<ChatBox />} />
      </Routes>
    </BrowserRouter>
    </div>
  );
}

export default App;