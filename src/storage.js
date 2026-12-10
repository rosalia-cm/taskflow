/**
 * @typedef {import("./task.js").Task} Task
 */

const STORAGE_KEY = "taskflow.tasks";

/**
 * Comprueba si el valor leído puede usarse como tarea.
 * @param {*} task
 * @returns {boolean}
 */
// Una tarea guardada tiene que ser un objeto con id, nombre y completada.
function isStoredTask(task) {
  if (typeof task !== "object" || task === null) return false;
  if (typeof task.id !== "string" || task.id.trim() === "") return false;
  if (typeof task.name !== "string") return false;
  if (typeof task.completed !== "boolean") return false;
  return true;
}

/**
 * Lee las tareas guardadas. Si el JSON está roto o los datos no son una lista, devuelve [].
 * @returns {Task[]}
 */
export function loadTasks() {
  try {
    const serializedTasks = localStorage.getItem(STORAGE_KEY);
    if (serializedTasks === null) {
      return [];
    }

    const tasks = JSON.parse(serializedTasks);
    if (!Array.isArray(tasks)) {
      return [];
    }

    return tasks.filter((task) => isStoredTask(task));
  } catch (error) {
    // JSON roto o localStorage bloqueado: la app arranca con la lista vacía.
    return [];
  }
}

/**
 * Guarda la lista en el navegador. No escribe si no recibe un array.
 * @param {Task[]} tasks
 * @returns {void}
 */
export function saveTasks(tasks) {
  if (!Array.isArray(tasks)) return;

  try {
    // LocalStorage solo guarda texto, así que convertimos la lista a JSON.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    // Si el navegador bloquea el almacenamiento, no se interrumpe la página.
  }
}
