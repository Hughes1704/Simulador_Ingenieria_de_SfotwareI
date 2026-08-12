import { useEffect, useState, useRef } from "react";
import { CSVLink } from "react-csv";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { supabase } from "../supabase";
import "./Simulacion.css";

interface BitacoraRow {
  tiempo_segundo: number;
  nivel_agua_litros: number;
  temperatura_actual: number;
}

function Simulacion() {
  const [potenciaWatts, setPotenciaWatts] = useState<number>(2000);
  const [temperaturaDeseada, setTemperaturaDeseada] = useState<number>(60);

  const [nivel, setNivel] = useState(100);
  const [temperatura, setTemperatura] = useState(15);

  const [valvulaEntrada, setValvulaEntrada] = useState(false);
  const [valvulaSalida, setValvulaSalida] = useState(false);

  const [datosBitacora, setDatosBitacora] = useState<BitacoraRow[]>([]);
  const [idSimulacion, setIdSimulacion] = useState<number | null>(null);

  const [simulando, setSimulando] = useState(false);
  const [tiempoSimulado, setTiempoSimulado] = useState(0);
  const [mostrarDashboard, setMostrarDashboard] = useState(false);

  // Referencias para el motor pre-calculado (Evita bugs de React StrictMode)
  const pasosRef = useRef<BitacoraRow[]>([]);
  const pasoActualRef = useRef(0);
  const historialRef = useRef<BitacoraRow[]>([]);

  // Animación manual de válvulas
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (valvulaEntrada || valvulaSalida) {
      interval = setInterval(() => {
        if (valvulaEntrada && nivel < 200) {
          setNivel((prev) => {
            const nuevoNivel = Math.min(200, prev + 1);
            setTemperatura(
              (tempActual) => (prev * tempActual + 1 * 15) / nuevoNivel,
            );
            return nuevoNivel;
          });
        }
        if (valvulaSalida && nivel > 0) {
          setNivel((prev) => Math.max(0, prev - 1));
        }
      }, 50);
    }
    return () => clearInterval(interval);
  }, [valvulaEntrada, valvulaSalida, nivel]);

  // Motor de simulación (Dibuja los pasos pre-calculados)
  useEffect(() => {
    let animacionInterval: ReturnType<typeof setInterval>;

    if (simulando) {
      animacionInterval = setInterval(() => {
        pasoActualRef.current += 1;
        const index = pasoActualRef.current;
        const steps = pasosRef.current;

        if (index < steps.length) {
          const step = steps[index];
          setTemperatura(step.temperatura_actual);
          setTiempoSimulado(step.tiempo_segundo);
          historialRef.current.push(step);

          if (index === steps.length - 1) {
            finalizarSimulacion(false);
          }
        }
      }, 250);
    }

    return () => clearInterval(animacionInterval);
  }, [simulando]);

  const iniciarSimulacion = () => {
    if (nivel <= 0) return alert("El tanque está vacío.");
    if (temperatura >= temperaturaDeseada)
      return alert("Temperatura deseada ya alcanzada.");

    // PRE-CÁLCULO MATEMÁTICO (Garantiza precisión en el CSV)
    const masaGramos = nivel * 1000;
    const calorEspecifico = 4.186;
    const segundosPorGrado = (masaGramos * calorEspecifico * 1) / potenciaWatts;

    const steps: BitacoraRow[] = [];
    let currentTemp = Math.round(temperatura * 100) / 100;
    let currentTime = 0;

    steps.push({
      tiempo_segundo: 0,
      nivel_agua_litros: Math.round(nivel * 100) / 100,
      temperatura_actual: currentTemp,
    });

    while (currentTemp < temperaturaDeseada) {
      currentTemp += 1;
      currentTime += segundosPorGrado;
      if (currentTemp > temperaturaDeseada) currentTemp = temperaturaDeseada;

      steps.push({
        tiempo_segundo: Math.round(currentTime),
        nivel_agua_litros: Math.round(nivel * 100) / 100,
        temperatura_actual: Math.round(currentTemp * 100) / 100,
      });
    }

    // Guardar el mapa de ruta y arrancar
    pasosRef.current = steps;
    pasoActualRef.current = 0;
    historialRef.current = [steps[0]];

    setDatosBitacora([]);
    setTiempoSimulado(0);
    setSimulando(true);
  };

  const finalizarSimulacion = async (interrumpido: boolean) => {
    setSimulando(false);
    const bitacoraFinal = [...historialRef.current];
    setDatosBitacora(bitacoraFinal);
    const tiempoTotal = bitacoraFinal[bitacoraFinal.length - 1].tiempo_segundo;

    try {
      const { data, error } = await supabase
        .from("simulacion")
        .insert({
          potencia_watts: potenciaWatts,
          temperatura_deseada: temperaturaDeseada,
          volumen_maximo_litros: 200,
          tiempo_total_segundos: Math.round(tiempoTotal),
        })
        .select()
        .single();

      if (data && !error) {
        setIdSimulacion(data.id_simulacion);
        const bitacoraToInsert = bitacoraFinal.map((b) => ({
          id_simulacion: data.id_simulacion,
          ...b,
        }));
        await supabase.from("bitacora").insert(bitacoraToInsert);
      }
    } catch (e) {
      console.error("Error guardando datos", e);
    }

    if (!interrumpido) {
      setMostrarDashboard(true);
    }
  };

  const formatearTiempo = (segundosTotales: number) => {
    const h = Math.floor(segundosTotales / 3600);
    const m = Math.floor((segundosTotales % 3600) / 60);
    const s = Math.floor(segundosTotales % 60);
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const headersCSV = [
    { label: "Tiempo (s)", key: "tiempo_segundo" },
    { label: "Volumen (L)", key: "nivel_agua_litros" },
    { label: "Temperatura (°C)", key: "temperatura_actual" },
  ];

  return (
    <main className="simulacion-page">
      {/* MODAL DEL DASHBOARD */}
      {mostrarDashboard && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(15, 23, 42, 0.85)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "#1e293b",
              width: "90%",
              maxWidth: "900px",
              borderRadius: "12px",
              padding: "2rem",
              border: "1px solid #334155",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "2rem",
              }}
            >
              <h2 style={{ margin: 0, color: "#f1f5f9" }}>
                📊 Análisis de la Simulación
              </h2>
              <button
                onClick={() => setMostrarDashboard(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#ef4444",
                  fontSize: "1.5rem",
                  cursor: "pointer",
                }}
              >
                ✖
              </button>
            </div>

            <div
              style={{
                height: "350px",
                width: "100%",
                backgroundColor: "#0f172a",
                padding: "1.5rem",
                borderRadius: "8px",
                marginBottom: "2rem",
              }}
            >
              <h3
                style={{
                  color: "#38bdf8",
                  fontSize: "1rem",
                  marginBottom: "1rem",
                  textAlign: "center",
                  margin: 0,
                }}
              >
                Curva de Calentamiento (°C vs Tiempo)
              </h3>
              <ResponsiveContainer width="100%" height="90%">
                <LineChart data={datosBitacora}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="tiempo_segundo" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" domain={["auto", "auto"]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #334155",
                      color: "#f1f5f9",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="temperatura_actual"
                    name="Temp (°C)"
                    stroke="#ef4444"
                    strokeWidth={3}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div
              style={{
                overflowX: "auto",
                backgroundColor: "#0f172a",
                borderRadius: "8px",
                padding: "1rem",
              }}
            >
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  color: "#cbd5e1",
                  fontSize: "0.9rem",
                  textAlign: "center",
                }}
              >
                <thead>
                  <tr style={{ borderBottom: "2px solid #334155" }}>
                    <th style={{ padding: "12px" }}>Paso</th>
                    <th style={{ padding: "12px" }}>Tiempo (Segundos)</th>
                    <th style={{ padding: "12px" }}>Volumen (Litros)</th>
                    <th style={{ padding: "12px" }}>Temperatura (°C)</th>
                  </tr>
                </thead>
                <tbody>
                  {datosBitacora.map((fila, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #1e293b" }}>
                      <td style={{ padding: "10px" }}>{idx}</td>
                      <td style={{ padding: "10px" }}>
                        {fila.tiempo_segundo} s
                      </td>
                      <td style={{ padding: "10px" }}>
                        {fila.nivel_agua_litros} L
                      </td>
                      <td
                        style={{
                          padding: "10px",
                          color: "#ef4444",
                          fontWeight: "bold",
                        }}
                      >
                        {fila.temperatura_actual.toFixed(2)} °C
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PANTALLA PRINCIPAL */}
      <section className="simulacion-contenedor">
        <div className="titulo-panel">
          <div>
            <span className="etiqueta-superior">
              SISTEMA DE CONTROL (200L MAX)
            </span>
            <h1>Tanque Único de Pruebas</h1>
            <p>
              Ajusta las válvulas, visualiza el calentamiento acelerado y
              analiza los datos.
            </p>
          </div>
          <div className={`estado-general ${simulando ? "activo" : ""}`}>
            <span></span>
            {simulando ? "SIMULACIÓN EN PROGRESO" : "SISTEMA EN ESPERA"}
          </div>
        </div>

        <div className="panel-grid">
          <section className="card">
            <div className="card-header-simple">
              <h2>⚙ Parámetros</h2>
            </div>
            <div className="estado-lista">
              <div className="estado-fila">
                <label>Potencia (Watts)</label>
                <input
                  type="number"
                  value={potenciaWatts}
                  onChange={(e) => setPotenciaWatts(Number(e.target.value))}
                  disabled={simulando}
                  style={{ width: "80px", textAlign: "right" }}
                />
              </div>
              <div className="estado-fila">
                <label>Temp. Deseada (°C)</label>
                <input
                  type="number"
                  value={temperaturaDeseada}
                  onChange={(e) =>
                    setTemperaturaDeseada(Number(e.target.value))
                  }
                  disabled={simulando}
                  style={{ width: "80px", textAlign: "right" }}
                />
              </div>
            </div>

            <div
              style={{
                marginTop: "1.5rem",
                display: "flex",
                gap: "1rem",
                flexDirection: "column",
              }}
            >
              <button
                className={`btn-simulacion ${simulando ? "detener" : "iniciar"}`}
                onClick={
                  simulando
                    ? () => finalizarSimulacion(true)
                    : iniciarSimulacion
                }
                disabled={valvulaEntrada || valvulaSalida}
              >
                {simulando
                  ? "■ Interrumpir Calentamiento"
                  : "▶ Iniciar Simulación"}
              </button>

              {!simulando && datosBitacora.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    flexDirection: "column",
                  }}
                >
                  <button
                    onClick={() => setMostrarDashboard(true)}
                    style={{
                      textAlign: "center",
                      padding: "10px",
                      backgroundColor: "#38bdf8",
                      color: "#0f172a",
                      borderRadius: "8px",
                      border: "none",
                      cursor: "pointer",
                      fontWeight: "bold",
                    }}
                  >
                    📊 Abrir Dashboard Analítico
                  </button>

                  <CSVLink
                    data={datosBitacora}
                    headers={headersCSV}
                    filename={`bitacora_simulacion.csv`}
                    style={{
                      textAlign: "center",
                      padding: "10px",
                      backgroundColor: "#0284c7",
                      color: "white",
                      borderRadius: "8px",
                      textDecoration: "none",
                    }}
                  >
                    📥 Descargar Bitácora (CSV)
                  </CSVLink>
                </div>
              )}
            </div>
          </section>

          <section className="card boiler-card-claro">
            <div
              className="resumen-boiler"
              style={{
                display: "flex",
                justifyContent: "space-around",
                marginBottom: "1rem",
                backgroundColor: "#0f172a",
                padding: "15px",
                borderRadius: "8px",
              }}
            >
              <div style={{ textAlign: "center", color: "#38bdf8" }}>
                <span style={{ fontSize: "12px", display: "block" }}>
                  VOLUMEN
                </span>
                <strong style={{ fontSize: "24px" }}>
                  {Math.round(nivel)} L
                </strong>
              </div>
              <div style={{ textAlign: "center", color: "#fb923c" }}>
                <span style={{ fontSize: "12px", display: "block" }}>
                  CRONÓMETRO ESTIMADO
                </span>
                <strong style={{ fontSize: "24px", fontFamily: "monospace" }}>
                  {formatearTiempo(tiempoSimulado)}
                </strong>
              </div>
            </div>

            <div className="maquina-area">
              <div className="tuberia-superior entrada-tubo">
                <span>ENTRADA</span>
              </div>
              <div className="tuberia-superior salida-tubo">
                <span>SALIDA</span>
              </div>

              <div className="boiler-visual">
                <div className="reflejo-metal"></div>
                <div className="boiler-nombre">BOILER 200L</div>
                <div
                  className="visor-agua"
                  style={{ position: "relative", height: "100%" }}
                >
                  <div
                    className="agua-visual"
                    style={{
                      height: `${(nivel / 200) * 100}%`,
                      position: "absolute",
                      bottom: 0,
                      width: "100%",
                    }}
                  >
                    <div className="onda"></div>
                  </div>
                  {/* Textos de los litros alineados exactamente al porcentaje correspondiente */}
                  <span
                    style={{
                      position: "absolute",
                      bottom: "100%",
                      left: "50%",
                      transform: "translateX(-50%)",
                      color: "#0f172a",
                      fontWeight: "900",
                      zIndex: 10,
                      fontSize: "0.85rem",
                    }}
                  >
                    200L
                  </span>
                  <span
                    style={{
                      position: "absolute",
                      bottom: "75%",
                      left: "50%",
                      transform: "translateX(-50%)",
                      color: "#0f172a",
                      fontWeight: "900",
                      zIndex: 10,
                      fontSize: "0.85rem",
                    }}
                  >
                    150L
                  </span>
                  <span
                    style={{
                      position: "absolute",
                      bottom: "50%",
                      left: "50%",
                      transform: "translateX(-50%)",
                      color: "#0f172a",
                      fontWeight: "900",
                      zIndex: 10,
                      fontSize: "0.85rem",
                    }}
                  >
                    100L
                  </span>
                  <span
                    style={{
                      position: "absolute",
                      bottom: "25%",
                      left: "50%",
                      transform: "translateX(-50%)",
                      color: "#0f172a",
                      fontWeight: "900",
                      zIndex: 10,
                      fontSize: "0.85rem",
                    }}
                  >
                    50L
                  </span>
                </div>

                <div className="termometro-boiler">
                  <div className="termometro-tubo">
                    <div
                      className="termometro-nivel"
                      style={{ height: `${Math.min(temperatura, 100)}%` }}
                    ></div>
                  </div>
                  <div
                    className="termometro-bola"
                    style={{ backgroundColor: "#ef4444" }}
                  ></div>
                </div>
                <div className="temperatura-boiler" style={{ color: "#fff" }}>
                  {temperatura.toFixed(1)} °C
                </div>
              </div>

              <div className="pies-boiler">
                <div></div>
                <div></div>
              </div>
            </div>

            <div
              className="botones-valvula"
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "10px",
                marginTop: "20px",
              }}
            >
              <button
                className={`btn-entrada ${valvulaEntrada ? "texto-verde" : ""}`}
                onMouseDown={() => setValvulaEntrada(true)}
                onMouseUp={() => setValvulaEntrada(false)}
                onMouseLeave={() => setValvulaEntrada(false)}
                disabled={simulando}
                style={{
                  cursor: "pointer",
                  padding: "10px",
                  border: "1px solid #38bdf8",
                  borderRadius: "5px",
                  background: valvulaEntrada ? "#0f172a" : "transparent",
                  color: "#38bdf8",
                }}
              >
                💧 Mantener para Llenar
              </button>
              <button
                className={`btn-salida ${valvulaSalida ? "texto-naranja" : ""}`}
                onMouseDown={() => setValvulaSalida(true)}
                onMouseUp={() => setValvulaSalida(false)}
                onMouseLeave={() => setValvulaSalida(false)}
                disabled={simulando}
                style={{
                  cursor: "pointer",
                  padding: "10px",
                  border: "1px solid #fb923c",
                  borderRadius: "5px",
                  background: valvulaSalida ? "#0f172a" : "transparent",
                  color: "#fb923c",
                }}
              >
                ↗ Mantener para Vaciar
              </button>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

export default Simulacion;
