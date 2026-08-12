import { useNavigate } from "react-router-dom";
import "./Home.css";

function Home() {
  // Inicializamos la función de navegación
  const navigate = useNavigate();

  return (
    <div className="home">
      {/* Header */}
      <header className="header">
        <h1>Simulador de Volumen y Temperatura</h1>
        <p>Ingeniería de Software I - Grupo 3</p>
      </header>

      {/* Hero / Sección principal */}
      <main className="hero">
        <div className="hero-content">
          <h2>Simula el comportamiento del agua</h2>
          <p>
            Explora cómo cambia el volumen del agua según su temperatura. Una
            herramienta educativa para entender conceptos de física e
            ingeniería.
          </p>

          <div className="buttons">
            {/* Agregamos el evento onClick para navegar a /simulacion */}
            <button
              className="btn-primary"
              onClick={() => navigate("/simulacion")}
            >
              Iniciar Simulación
            </button>

            <button className="btn-secondary">Ver Documentación</button>
          </div>
        </div>
      </main>

      {/* Características */}
      <section className="features">
        <div className="feature-card">
          <h3>Temperatura</h3>
          <p>
            Controla y visualiza el cambio de temperatura del agua en tiempo
            real.
          </p>
        </div>
        <div className="feature-card">
          <h3>Volumen</h3>
          <p>
            Observa cómo se expande o contrae el volumen según la temperatura.
          </p>
        </div>
        <div className="feature-card">
          <h3>Educativo</h3>
          <p>Ideal para estudiantes de ingeniería y ciencias.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>© 2026 - Simulador de Volumen y Temperatura | Grupo 3</p>
      </footer>
    </div>
  );
}

export default Home;
