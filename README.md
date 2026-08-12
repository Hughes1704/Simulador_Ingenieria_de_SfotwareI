# 💧 Simulador de Volumen y Temperatura (Tanque 200L)

**Universidad:** CEUTEC  
**Clase:** Ingeniería de Software I  
**Grupo:** 3

## 📑 Descripción del Proyecto

Este proyecto es una herramienta educativa e interactiva diseñada para simular el comportamiento termodinámico del agua dentro de un contenedor industrial de capacidad fija (200 Litros). El sistema permite a los usuarios manipular el nivel de agua mediante válvulas, aplicar diferentes potencias eléctricas (Watts) y visualizar el tiempo exacto que tomará alcanzar una temperatura deseada, generando una bitácora detallada de todo el proceso.

---

## 🛠 Tecnologías Utilizadas (Tech Stack)

### Frontend (Interfaz de Usuario)

- **React + TypeScript:** Desarrollo basado en componentes con tipado estricto para garantizar un código seguro y escalable.
- **Vite:** Herramienta de construcción (build tool) ultrarrápida para levantar el entorno de desarrollo local.
- **React Router DOM:** Enrutamiento del lado del cliente para la navegación fluida entre la pantalla de Inicio y el Simulador.
- **Recharts:** Librería de visualización de datos empleada para renderizar el Dashboard Analítico (Curva de Calentamiento).
- **React-CSV:** Herramienta para la exportación de la bitácora de datos a formato `.csv` en tiempo real.
- **CSS3 (Grid/Flexbox):** Maquetación responsiva con diseño en paleta oscura (Slate/Sky Blue) orientada a dashboards industriales.

### Backend y Base de Datos

- **Supabase (PostgreSQL):** Backend-as-a-Service (BaaS) utilizado para almacenar el historial de las simulaciones. Funciona mediante un modelo Maestro-Detalle con alta velocidad de inserción.

---

## 📐 Arquitectura de Base de Datos

El modelo relacional fue optimizado y normalizado a dos tablas principales para garantizar consultas rápidas y evitar redundancia:

1. **Tabla `simulacion` (Cabecera):**
   - Almacena los parámetros generales de la prueba: `id_simulacion` (PK), `potencia_watts`, `temperatura_deseada`, `volumen_maximo_litros` (fijo 200L), y `tiempo_total_segundos`.
2. **Tabla `bitacora` (Detalle/Time-Series):**
   - Almacena el recorrido segundo a segundo de la temperatura. Campos: `id_bitacora` (PK), `id_simulacion` (FK), `tiempo_segundo`, `nivel_agua_litros`, `temperatura_actual`.

---

## ⚙️ Fórmulas Físicas y Lógica Core

El simulador no utiliza tiempos arbitrarios; procesa los cálculos utilizando termodinámica real.

- **Fórmula de Calorimetría:** `Q = m * c * ΔT`
  - `m`: Masa del agua en gramos (Litros \* 1000).
  - `c`: Calor específico del agua (4.186 J/g°C).
  - `ΔT`: Diferencia entre la temperatura deseada y la temperatura actual.
- **Cálculo de Tiempo:** Sabiendo que 1 Watt = 1 Joule/segundo, el tiempo total se calcula dividiendo la energía total requerida (`Q`) entre la potencia ingresada (`P`).

**Estrategia "Time-Lapse" Pre-calculado:**
Para evitar que el usuario tenga que esperar horas en tiempo real para calentar grandes volúmenes de agua, el algoritmo pre-calcula toda la curva térmica de manera instantánea y luego utiliza el estado de React para animar el progreso acelerado en la interfaz, insertando posteriormente los datos precisos en la base de datos y en el CSV.

---

## 👥 Metodología y Modelo de Trabajo

El proyecto fue desarrollado bajo una adaptación del marco de trabajo ágil **Scrum**, implementando un flujo estricto de control de versiones (Git Flow):

- **Scrum Master & Tech Lead:** Liderazgo técnico, diseño de arquitectura BD, refactorización core, dashboard y DevOps.
- **Frontend Developers:** Maquetación UI/UX, creación de componentes modulares y enrutamiento (Home y vistas del Simulador).
- **Database Administrator (DBA):** Gestión de esquemas y permisos en Supabase.

**Git Workflow:**

1. Protección de la rama `main`.
2. Desarrollo de características aisladas en ramas `feature/*` (ej. `feature/pantalla-home`).
3. Auditoría de código mediante **Pull Requests** y Code Reviews antes de realizar cualquier merge (Fusión).

---

## 📖 Instrucciones de Uso (Manual de Usuario)

1. **Pantalla de Inicio:** Al abrir la aplicación, haga clic en el botón "Iniciar Simulación".
2. **Llenado del Tanque:** En la pantalla del simulador, mantenga presionado el botón azul **"Mantener para Llenar"** o el botón naranja **"Mantener para Vaciar"** hasta obtener los litros deseados (Visualizados en el visor digital).
3. **Parámetros:** Ingrese la Potencia de la resistencia (en Watts) y la Temperatura Deseada (en °C).
4. **Simular:** Haga clic en **"Iniciar Simulación"**. El cronómetro estimado avanzará de forma acelerada mientras la temperatura sube en el gráfico visual.
5. **Análisis:** Al finalizar (o al interrumpir manualmente), el sistema revelará dos opciones:
   - **Abrir Dashboard Analítico:** Muestra una ventana emergente (Modal) con la gráfica interactiva y la tabla de datos precisos.
   - **Descargar Bitácora (CSV):** Descarga el archivo de respaldo físico para análisis externo en Excel.
