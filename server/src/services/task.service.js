const crypto = require("crypto");

// Persistencia simulada: la lista desaparece al reiniciar el proceso.
let tasks = [];

/**
 * Devuelve una copia de cada tarea para que quien llama no mute el array interno.
 * @returns {{id: string, name: string, completed: boolean}[]}
 */
function obtenerTodas() {
  return tasks.map((task) => ({ ...task }));
}

/**
 * Crea una tarea pendiente. El id lo asigna el servidor.
 * @param {{name: string}} data
 * @returns {{id: string, name: string, completed: boolean}}
 */
function crearTarea(data) {
  const task = {
    id: crypto.randomUUID(),
    name: data.name,
    completed: false,
  };

  tasks.push(task);
  return { ...task };
}

/**
 * Sustituye nombre y/o estado. Si el id no existe, lanza NOT_FOUND.
 * @param {string} id
 * @param {{name?: string, completed?: boolean}} changes
 * @returns {{id: string, name: string, completed: boolean}}
 */
function actualizarTarea(id, changes) {
  const task = tasks.find((currentTask) => currentTask.id === id);
  if (!task) {
    throw new Error("NOT_FOUND");
  }

  if (typeof changes.name === "string") {
    task.name = changes.name;
  }

  if (typeof changes.completed === "boolean") {
    task.completed = changes.completed;
  }

  return { ...task };
}

/**
 * Borra la tarea. Si el id no existe, lanza NOT_FOUND.
 * @param {string} id
 * @returns {void}
 */
function eliminarTarea(id) {
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) {
    throw new Error("NOT_FOUND");
  }

  tasks.splice(index, 1);
}

/**
 * Reordena la lista si ids es exactamente el conjunto actual.
 * Si no coincide, lanza INVALID_ORDER para que el controlador responda 400.
 * @param {string[]} ids
 * @returns {{id: string, name: string, completed: boolean}[]}
 */
function reordenarTareas(ids) {
  if (ids.length !== tasks.length) {
    throw new Error("INVALID_ORDER");
  }

  const tasksById = new Map(tasks.map((task) => [task.id, task]));
  const seenIds = new Set();
  const nextTasks = [];

  for (const id of ids) {
    const task = tasksById.get(id);
    if (!task || seenIds.has(id)) {
      throw new Error("INVALID_ORDER");
    }

    seenIds.add(id);
    nextTasks.push(task);
  }

  tasks = nextTasks;
  return obtenerTodas();
}

module.exports = {
  obtenerTodas,
  crearTarea,
  actualizarTarea,
  eliminarTarea,
  reordenarTareas,
};
