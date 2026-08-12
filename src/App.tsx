import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import Simulacion from "./components/Simulacion";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/simulacion" element={<Simulacion />} />
        {/* Aquí agregaremos la ruta del Dashboard más adelante */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
