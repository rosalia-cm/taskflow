/**
 * @typedef {object} Task
 * @property {string} id
 * @property {string} name
 * @property {boolean} completed
 */

/**
 * @param {string} name
 * @returns {Task}
 */
export function createTask(name) {
  return {
    // El ID permite encontrar la tarea al actualizarla o eliminarla.
    id: crypto.randomUUID(),
    name,
    completed: false,
  };
}
