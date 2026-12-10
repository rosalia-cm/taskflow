/**
 * @typedef {object} Task
 * @property {string} id
 * @property {string} name
 * @property {boolean} completed
 */

/**
 * Crea una tarea pendiente. Si el nombre queda vacío, devuelve null.
 * @param {string} name
 * @returns {Task|null}
 */
export function createTask(name) {
  if (typeof name !== "string") return null;

  const trimmedName = name.trim();
  if (!trimmedName) return null;

  return {
    // El ID permite encontrar la tarea al actualizarla o eliminarla, 
    // aunque existan dos tareas con el mismo nombre.
    id: crypto.randomUUID(),
    name: trimmedName,
    completed: false,
  };
}

/**
 * Marca o desmarca la tarea. Si el id no está, devuelve el mismo array.
 * @param {Task[]} tasks
 * @param {string} taskId
 * @param {boolean} completed
 * @returns {Task[]}
 */
export function toggleTaskCompletion(tasks, taskId, completed) {
  const taskExists = tasks.some((task) => task.id === taskId);
  if (!taskExists) return tasks;

  return tasks.map((task) =>
    task.id === taskId ? { ...task, completed } : task,
  );
}

/**
 * Cambia el nombre si el id existe y el texto recortado no está vacío.
 * @param {Task[]} tasks
 * @param {string} taskId
 * @param {string} name
 * @returns {Task[]}
 */
export function renameTask(tasks, taskId, name) {
  if (typeof name !== "string") return tasks;

  const trimmedName = name.trim();
  if (!trimmedName) return tasks;

  const taskExists = tasks.some((task) => task.id === taskId);
  if (!taskExists) return tasks;

  return tasks.map((task) => (task.id === taskId ? { ...task, name: trimmedName } : task));
}

/**
 * Quita la tarea. Si el id no está, devuelve el mismo array.
 * @param {Task[]} tasks
 * @param {string} taskId
 * @returns {Task[]}
 */
export function removeTask(tasks, taskId) {
  const taskExists = tasks.some((task) => task.id === taskId);
  if (!taskExists) return tasks;

  return tasks.filter((task) => task.id !== taskId);
}

/**
 * @param {Task[]} tasks
 * @param {string} taskId
 * @param {string} targetTaskId
 * @param {boolean} placeAfter
 * @returns {Task[]}
 */
export function moveTaskBeforeOrAfter(tasks, taskId, targetTaskId, placeAfter) {
  if (taskId === targetTaskId) return tasks;

  const taskIndex = tasks.findIndex((task) => task.id === taskId);
  if (taskIndex === -1) return tasks;

  const updatedTasks = [...tasks];
  const [taskToMove] = updatedTasks.splice(taskIndex, 1);
  const targetIndex = updatedTasks.findIndex((task) => task.id === targetTaskId);
  if (targetIndex === -1) return tasks;

  updatedTasks.splice(targetIndex + (placeAfter ? 1 : 0), 0, taskToMove);
  return updatedTasks;
}

/**
 * Pasa el texto a minúsculas y quita los acentos para poder buscar.
 * @param {string} text
 * @returns {string}
 */
// Minúsculas y sin marcas de acento para comparar "presu" con "Presupuesto".
function normalizeForSearch(text) {
  return text.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/**
 * @param {Task[]} tasks
 * @param {string} filter
 * @param {string} searchText
 * @param {boolean} sortAlphabetically
 * @returns {Task[]}
 */
export function tasksForView(tasks, filter, searchText, sortAlphabetically) {
  const tasksInFilter = tasks.filter((task) => {
    if (filter === "pending") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  const searchQuery = searchText.trim();
  const normalizedQuery = normalizeForSearch(searchQuery);
  const tasksMatchingSearch = normalizedQuery
    ? tasksInFilter.filter((task) => normalizeForSearch(task.name).includes(normalizedQuery))
    : tasksInFilter;

  if (!sortAlphabetically) return tasksMatchingSearch;

  return [...tasksMatchingSearch].sort((firstTask, secondTask) =>
    firstTask.name.localeCompare(secondTask.name, "es", { sensitivity: "base" }),
  );
}

/**
 * @param {string} filter
 * @param {boolean} sortAlphabetically
 * @param {string} searchText
 * @returns {boolean}
 */
export function canReorderView(filter, sortAlphabetically, searchText) {
  return filter === "all" && !sortAlphabetically && searchText.trim() === "";
}
