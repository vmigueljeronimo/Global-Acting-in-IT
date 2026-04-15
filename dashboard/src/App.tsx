import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Water from "./pages/Water";
import Trees from "./pages/Trees";
import AddData from "./pages/AddData";
import Login from "./pages/Login";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

function App() {
  return (
    <div>
      <Navbar />
      <div style={{ display: "flex" }}>
        <Sidebar />
        <div style={{ marginLeft: 0, flex: 1, padding: "48px", minHeight: "calc(100vh - 56px)" }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/water" element={<Water />} />
            <Route path="/trees" element={<Trees />} />
            <Route path="/add-data" element={<AddData />} />
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default App;