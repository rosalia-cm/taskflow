const express = require("express");
const cors = require("cors");
const { port } = require("./config/env");
const taskRoutes = require("./routes/task.routes");

const app = express();

app.use(express.json());
app.use(cors());

// Auditoría: mide cada petición y escribe método, ruta, estado y duración al terminar.
const loggerAcademico = (req, res, next) => {
  const inicio = performance.now();

  res.on("finish", () => {
    const duracion = performance.now() - inicio;
    console.log(
      `[${req.method}] ${req.originalUrl} - Estado: ${res.statusCode} (${duracion.toFixed(2)}ms)`,
    );
  });

  next();
};

app.use(loggerAcademico);
app.use("/api/v1/tasks", taskRoutes);

// Cuatro parámetros: Express solo lo trata como manejador de errores con esta firma.
app.use((err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err.message === "NOT_FOUND") {
    res.status(404).json({ error: "Tarea no encontrada." });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Error interno del servidor." });
});

app.listen(port, () => {
  console.log(`API de TaskFlow escuchando en http://localhost:${port}`);
});
