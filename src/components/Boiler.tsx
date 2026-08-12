import "./Boiler.css";

interface BoilerProps {
  id: number;
  nombre: string;
  volumen: number;
  temperatura: number;
  activo: boolean;

  onAumentarVolumen: () => void;
  onDisminuirVolumen: () => void;

  onAumentarTemperatura: () => void;
  onDisminuirTemperatura: () => void;

  onEncender: () => void;
}

function Boiler({
  id,
  nombre,
  volumen,
  temperatura,
  activo,
  onAumentarVolumen,
  onDisminuirVolumen,
  onAumentarTemperatura,
  onDisminuirTemperatura,
  onEncender,
}: BoilerProps) {

  const obtenerEstado = () => {
    if (!activo) {
      return "DETENIDO";
    }

    if (temperatura >= 90) {
      return "CRÍTICO";
    }

    if (temperatura >= 75) {
      return "ADVERTENCIA";
    }

    return "OPERANDO";
  };

  const estado = obtenerEstado();

  return (
    <article className={`boiler-card estado-${estado.toLowerCase()}`}>

      {/* Encabezado */}
      <div className="boiler-header">

        <div>
          <span className="boiler-numero">
            UNIT {String(id).padStart(2, "0")}
          </span>

          <h2>{nombre}</h2>
        </div>

        <div className={`estado-badge ${estado.toLowerCase()}`}>
          <span className="estado-led"></span>
          {estado}
        </div>

      </div>

      {/* Indicadores */}
      <div className="indicadores-superiores">

        <div className="indicador">
          <span>VOLUMEN</span>
          <strong>{volumen}%</strong>
        </div>

        <div className="indicador">
          <span>TEMPERATURA</span>
          <strong>{temperatura} °C</strong>
        </div>

      </div>

      {/* Boiler visual */}
      <div className="boiler-maquina">

        {/* Tuberías */}
        <div className="tuberia entrada"></div>
        <div className="tuberia salida"></div>

        <div className={`tanque ${activo ? "tanque-activo" : ""}`}>

          <div className="reflejo"></div>

          <div className="placa-boiler">
            {nombre}
          </div>

          {/* Zona de agua */}
          <div className="visor">

            <div
              className="agua"
              style={{
                height: `${volumen}%`,
              }}
            >
              <div className="ola ola1"></div>
              <div className="ola ola2"></div>
            </div>

            <div className="marcador marcador-100">
              100
            </div>

            <div className="marcador marcador-75">
              75
            </div>

            <div className="marcador marcador-50">
              50
            </div>

            <div className="marcador marcador-25">
              25
            </div>

          </div>

          {/* Termómetro */}
          <div className="termometro">

            <div className="termometro-barra">

              <div
                className="mercurio"
                style={{
                  height: `${Math.min(temperatura, 100)}%`,
                }}
              ></div>

            </div>

            <span>🌡</span>

          </div>

          <div className="temperatura-display">
            {temperatura} °C
          </div>

          <div className="nivel-display">
            NIVEL {volumen}%
          </div>

        </div>

        {/* Patas */}
        <div className="soportes">
          <div></div>
          <div></div>
        </div>

      </div>

      {/* Controles volumen */}
      <section className="grupo-control">

        <div className="control-titulo">
          <span>💧 Volumen</span>
          <span>{volumen}%</span>
        </div>

        <div className="control-botones">

          <button
            onClick={onDisminuirVolumen}
            disabled={volumen <= 0}
          >
            −
          </button>

          <div className="barra-control">
            <div
              className="progreso volumen"
              style={{
                width: `${volumen}%`,
              }}
            ></div>
          </div>

          <button
            onClick={onAumentarVolumen}
            disabled={volumen >= 100}
          >
            +
          </button>

        </div>

      </section>

      {/* Controles temperatura */}
      <section className="grupo-control">

        <div className="control-titulo">
          <span>🌡 Temperatura</span>
          <span>{temperatura} °C</span>
        </div>

        <div className="control-botones">

          <button
            onClick={onDisminuirTemperatura}
            disabled={temperatura <= 0}
          >
            −
          </button>

          <div className="barra-control">

            <div
              className="progreso temperatura"
              style={{
                width: `${Math.min(temperatura, 100)}%`,
              }}
            ></div>

          </div>

          <button
            onClick={onAumentarTemperatura}
            disabled={temperatura >= 100}
          >
            +
          </button>

        </div>

      </section>

      {/* Encender individual */}
      <button
        className={`boton-power ${activo ? "encendido" : ""}`}
        onClick={onEncender}
      >
        <span>⏻</span>
        {activo ? "DETENER BOILER" : "ENCENDER BOILER"}
      </button>

    </article>
  );
}

export default Boiler;