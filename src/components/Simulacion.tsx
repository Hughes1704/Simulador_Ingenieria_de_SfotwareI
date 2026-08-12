import { useEffect, useState } from "react";
import "./Simulacion.css";

interface BoilerData {
  id: number;
  nombre: string;
  nivel: number;
  temperatura: number;
  temperaturaDeseada: number;
  valvulaEntrada: boolean;
  valvulaSalida: boolean;
  simulando: boolean;
}

function Simulacion() {
  const valoresIniciales: BoilerData[] = [
    {
      id: 1,
      nombre: "Boiler 01",
      nivel: 50,
      temperatura: 25,
      temperaturaDeseada: 40,
      valvulaEntrada: false,
      valvulaSalida: false,
      simulando: false,
    },
    {
      id: 2,
      nombre: "Boiler 02",
      nivel: 65,
      temperatura: 30,
      temperaturaDeseada: 50,
      valvulaEntrada: false,
      valvulaSalida: false,
      simulando: false,
    },
    {
      id: 3,
      nombre: "Boiler 03",
      nivel: 40,
      temperatura: 22,
      temperaturaDeseada: 45,
      valvulaEntrada: false,
      valvulaSalida: false,
      simulando: false,
    },
  ];

  const [boilers, setBoilers] = useState<BoilerData[]>(valoresIniciales);
  const [boilerSeleccionado, setBoilerSeleccionado] = useState(1);

  const boiler =
    boilers.find((item) => item.id === boilerSeleccionado) ?? boilers[0];

  const resistenciaEncendida =
    boiler.simulando &&
    boiler.nivel > 10 &&
    boiler.temperatura < boiler.temperaturaDeseada;

  const modificarBoiler = (cambios: Partial<BoilerData>) => {
    setBoilers((actuales) =>
      actuales.map((item) =>
        item.id === boilerSeleccionado
          ? {
              ...item,
              ...cambios,
            }
          : item
      )
    );
  };

  const abrirEntrada = () => {
    modificarBoiler({
      valvulaEntrada: true,
      valvulaSalida: false,
    });
  };

  const abrirSalida = () => {
    modificarBoiler({
      valvulaEntrada: false,
      valvulaSalida: true,
    });
  };

  const cerrarValvulas = () => {
    modificarBoiler({
      valvulaEntrada: false,
      valvulaSalida: false,
    });
  };

  const cambiarSimulacion = () => {
    modificarBoiler({
      simulando: !boiler.simulando,
    });
  };

  const reiniciarBoiler = () => {
    const inicial = valoresIniciales.find(
      (item) => item.id === boilerSeleccionado
    );

    if (!inicial) return;

    setBoilers((actuales) =>
      actuales.map((item) =>
        item.id === boilerSeleccionado
          ? { ...inicial }
          : item
      )
    );
  };

  const cambiarTemperaturaDeseada = (valor: number) => {
    modificarBoiler({
      temperaturaDeseada: Math.max(20, Math.min(100, valor)),
    });
  };

  useEffect(() => {
    if (!boiler.simulando) return;

    const intervalo = setInterval(() => {
      setBoilers((actuales) =>
        actuales.map((item) => {
          if (item.id !== boilerSeleccionado || !item.simulando) {
            return item;
          }

          let nuevoNivel = item.nivel;
          let nuevaTemperatura = item.temperatura;

          // Entrada de agua
          if (item.valvulaEntrada) {
            nuevoNivel = Math.min(100, nuevoNivel + 1);
          }

          // Salida de agua
          if (item.valvulaSalida) {
            nuevoNivel = Math.max(0, nuevoNivel - 1);
          }

          // Calentamiento automático
          if (
            nuevoNivel > 10 &&
            nuevaTemperatura < item.temperaturaDeseada
          ) {
            nuevaTemperatura = Math.min(
              item.temperaturaDeseada,
              nuevaTemperatura + 0.5
            );
          }

          // Enfriamiento natural
          if (
            nuevaTemperatura > item.temperaturaDeseada
          ) {
            nuevaTemperatura = Math.max(
              item.temperaturaDeseada,
              nuevaTemperatura - 0.3
            );
          }

          return {
            ...item,
            nivel: Number(nuevoNivel.toFixed(1)),
            temperatura: Number(nuevaTemperatura.toFixed(1)),
          };
        })
      );
    }, 1000);

    return () => clearInterval(intervalo);
  }, [
    boiler.simulando,
    boilerSeleccionado,
  ]);

  const obtenerMensaje = () => {
    if (!boiler.simulando) {
      return {
        tipo: "info",
        texto: "Sistema listo para iniciar la simulación.",
      };
    }

    if (boiler.nivel <= 10) {
      return {
        tipo: "peligro",
        texto: "Nivel crítico de agua. La resistencia está protegida.",
      };
    }

    if (boiler.nivel >= 95) {
      return {
        tipo: "advertencia",
        texto: "Advertencia: el tanque está próximo a su capacidad máxima.",
      };
    }

    if (resistenciaEncendida) {
      return {
        tipo: "advertencia",
        texto: "El sistema está calentando el agua.",
      };
    }

    if (
      boiler.temperatura >=
      boiler.temperaturaDeseada
    ) {
      return {
        tipo: "exito",
        texto: "Temperatura objetivo alcanzada.",
      };
    }

    return {
      tipo: "exito",
      texto: "Sistema operando normalmente.",
    };
  };

  const mensaje = obtenerMensaje();

  return (
    <main className="simulacion-page">
      <section className="simulacion-contenedor">

        {/* Encabezado */}

        <div className="titulo-panel">
          <div>
            <span className="etiqueta-superior">
              SISTEMA DE CONTROL
            </span>

            <h1>Panel de control de Boilers</h1>

            <p>
              Simulación de nivel de agua,
              temperatura y válvulas.
            </p>
          </div>

          <div
            className={`estado-general ${
              boiler.simulando ? "activo" : ""
            }`}
          >
            <span></span>

            {boiler.simulando
              ? "SIMULACIÓN ACTIVA"
              : "SISTEMA DETENIDO"}
          </div>
        </div>

        {/* Selector */}

        <section className="selector-unidad">
          <div>
            <span>UNIDAD SELECCIONADA</span>

            <strong>{boiler.nombre}</strong>
          </div>

          <div className="selector-botones">
            {boilers.map((item) => (
              <button
                key={item.id}
                className={
                  boilerSeleccionado === item.id
                    ? "seleccionado"
                    : ""
                }
                onClick={() =>
                  setBoilerSeleccionado(item.id)
                }
              >
                {item.nombre}
              </button>
            ))}
          </div>
        </section>

        {/* Primera fila */}

        <div className="panel-grid">

          {/* Boiler */}

          <section className="card boiler-card-claro">
            <div className="card-header">
              <div>
                <span className="card-label">
                  UNIDAD {String(boiler.id).padStart(2, "0")}
                </span>

                <h2>{boiler.nombre}</h2>
              </div>

              <span
                className={`estado-mini ${
                  boiler.simulando
                    ? "operando"
                    : "detenido"
                }`}
              >
                {boiler.simulando
                  ? "OPERANDO"
                  : "DETENIDO"}
              </span>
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

                <div className="boiler-nombre">
                  BOILER
                </div>

                <div className="visor-agua">

                  <div
                    className="agua-visual"
                    style={{
                      height: `${boiler.nivel}%`,
                    }}
                  >
                    <div className="onda"></div>
                  </div>

                  <span className="marca marca100">
                    100
                  </span>

                  <span className="marca marca75">
                    75
                  </span>

                  <span className="marca marca50">
                    50
                  </span>

                  <span className="marca marca25">
                    25
                  </span>

                  <strong className="porcentaje-agua">
                    {boiler.nivel}%
                  </strong>

                </div>

                <div className="termometro-boiler">
                  <div className="termometro-tubo">
                    <div
                      className="termometro-nivel"
                      style={{
                        height: `${Math.min(
                          boiler.temperatura,
                          100
                        )}%`,
                      }}
                    ></div>
                  </div>

                  <div className="termometro-bola"></div>
                </div>

                <div className="temperatura-boiler">
                  {boiler.temperatura.toFixed(1)} °C
                </div>

              </div>

              <div className="pies-boiler">
                <div></div>
                <div></div>
              </div>

            </div>

            <div className="resumen-boiler">

              <div>
                <span>Nivel actual</span>
                <strong>{boiler.nivel}%</strong>
              </div>

              <div>
                <span>Temperatura</span>
                <strong>
                  {boiler.temperatura.toFixed(1)} °C
                </strong>
              </div>

            </div>
          </section>

          {/* Estado del sistema */}

          <section className="card">

            <div className="card-header-simple">
              <span className="icono-card">⚙</span>

              <div>
                <span className="card-label">
                  MONITOREO
                </span>

                <h2>Estado del sistema</h2>
              </div>
            </div>

            <div className="estado-lista">

              <div className="estado-fila">
                <span>Nivel del agua</span>
                <strong>{boiler.nivel}%</strong>
              </div>

              <div className="estado-fila">
                <span>Temperatura actual</span>

                <strong>
                  {boiler.temperatura.toFixed(1)} °C
                </strong>
              </div>

              <div className="estado-fila">
                <span>Temperatura deseada</span>

                <strong>
                  {boiler.temperaturaDeseada} °C
                </strong>
              </div>

              <div className="estado-fila">
                <span>Válvula de entrada</span>

                <strong
                  className={
                    boiler.valvulaEntrada
                      ? "texto-verde"
                      : ""
                  }
                >
                  {boiler.valvulaEntrada
                    ? "Abierta"
                    : "Cerrada"}
                </strong>
              </div>

              <div className="estado-fila">
                <span>Válvula de salida</span>

                <strong
                  className={
                    boiler.valvulaSalida
                      ? "texto-naranja"
                      : ""
                  }
                >
                  {boiler.valvulaSalida
                    ? "Abierta"
                    : "Cerrada"}
                </strong>
              </div>

              <div className="estado-fila">
                <span>Resistencia</span>

                <strong
                  className={
                    resistenciaEncendida
                      ? "texto-rojo"
                      : ""
                  }
                >
                  {resistenciaEncendida
                    ? "Encendida"
                    : "Apagada"}
                </strong>
              </div>

              <div className="estado-fila">
                <span>Simulación</span>

                <strong>
                  {boiler.simulando
                    ? "Activa"
                    : "Detenida"}
                </strong>
              </div>

            </div>

            <div
              className={`mensaje-sistema ${mensaje.tipo}`}
            >
              <span className="mensaje-punto"></span>
              {mensaje.texto}
            </div>

          </section>

          {/* Control válvulas */}

          <section className="card">

            <div className="card-header-simple">
              <span className="icono-card">↔</span>

              <div>
                <span className="card-label">
                  CONTROL DE FLUJO
                </span>

                <h2>Control de válvulas</h2>
              </div>
            </div>

            <div className="estado-valvulas">

              <div>
                <span>Entrada</span>

                <strong
                  className={
                    boiler.valvulaEntrada
                      ? "texto-verde"
                      : ""
                  }
                >
                  {boiler.valvulaEntrada
                    ? "ABIERTA"
                    : "CERRADA"}
                </strong>
              </div>

              <div>
                <span>Salida</span>

                <strong
                  className={
                    boiler.valvulaSalida
                      ? "texto-naranja"
                      : ""
                  }
                >
                  {boiler.valvulaSalida
                    ? "ABIERTA"
                    : "CERRADA"}
                </strong>
              </div>

            </div>

            <div className="botones-valvula">

              <button
                className="btn-entrada"
                onClick={abrirEntrada}
              >
                💧 Abrir entrada
              </button>

              <button
                className="btn-salida"
                onClick={abrirSalida}
              >
                ↗ Abrir salida
              </button>

              <button
                className="btn-cerrar"
                onClick={cerrarValvulas}
              >
                ✕ Cerrar válvulas
              </button>

            </div>

          </section>

          {/* Temperatura */}

          <section className="card">

            <div className="card-header-simple">
              <span className="icono-card">🌡</span>

              <div>
                <span className="card-label">
                  CONTROL TÉRMICO
                </span>

                <h2>Control de temperatura</h2>
              </div>
            </div>

            <div className="temperatura-objetivo">

              <label htmlFor="tempObjetivo">
                Temperatura deseada
              </label>

              <div className="input-temperatura">

                <input
                  id="tempObjetivo"
                  type="number"
                  min="20"
                  max="100"
                  value={boiler.temperaturaDeseada}
                  onChange={(event) =>
                    cambiarTemperaturaDeseada(
                      Number(event.target.value)
                    )
                  }
                />

                <span>°C</span>

              </div>

            </div>

            <input
              className="slider-temperatura"
              type="range"
              min="20"
              max="100"
              value={boiler.temperaturaDeseada}
              onChange={(event) =>
                cambiarTemperaturaDeseada(
                  Number(event.target.value)
                )
              }
            />

            <div className="temperaturas-grid">

              <div>
                <span>Actual</span>

                <strong>
                  {boiler.temperatura.toFixed(1)}°
                </strong>
              </div>

              <div>
                <span>Objetivo</span>

                <strong>
                  {boiler.temperaturaDeseada}°
                </strong>
              </div>

            </div>

            <div className="resistencia-panel">

              <div>
                <span>Resistencia eléctrica</span>

                <strong>
                  {resistenciaEncendida
                    ? "Calentando"
                    : "En espera"}
                </strong>
              </div>

              <div
                className={`led-resistencia ${
                  resistenciaEncendida
                    ? "encendida"
                    : ""
                }`}
              ></div>

            </div>

          </section>

        </div>

        {/* Control inferior */}

        <section className="control-simulacion">

          <div>
            <span className="card-label">
              CONTROL DE SIMULACIÓN
            </span>

            <h2>
              {boiler.nombre}
            </h2>

            <p>
              Inicia o detén el comportamiento
              automático de la unidad seleccionada.
            </p>
          </div>

          <div className="acciones-simulacion">

            <button
              className={`btn-simulacion ${
                boiler.simulando
                  ? "detener"
                  : "iniciar"
              }`}
              onClick={cambiarSimulacion}
            >
              {boiler.simulando
                ? "■ Detener simulación"
                : "▶ Iniciar simulación"}
            </button>

            <button
              className="btn-reiniciar"
              onClick={reiniciarBoiler}
            >
              ↻ Reiniciar
            </button>

          </div>

        </section>

      </section>
    </main>
  );
}

export default Simulacion;