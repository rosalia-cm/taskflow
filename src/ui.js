import { canReorderView, tasksForView } from "./task.js";

/**
 * @typedef {import("./task.js").Task} Task
 */

const taskList = document.querySelector("#tasks");
const taskTemplate = document.querySelector("#task-template");
const emptyState = document.querySelector("#empty-state");
const templateItem = taskTemplate ? taskTemplate.content.firstElementChild : null;
const filterButtons = document.querySelectorAll("[data-filter]");
const sortAlphabeticallyButton = document.querySelector("#sort-alphabetically");
const totalTasks = document.querySelector("#total-tasks");
const pendingTasks = document.querySelector("#pending-tasks");
const completedTasks = document.querySelector("#completed-tasks");
const progressBar = document.querySelector("#progress-bar");
const progressPercentage = document.querySelector("#progress-percentage");
const networkStatus = document.querySelector("#network-status");
const networkError = document.querySelector("#network-error");
const taskListSection = document.querySelector("#task-list");

export { taskList };

/**
 * Muestra el texto de espera mientras una petición viaja al servidor.
 * @param {string} message
 * @returns {void}
 */
export function showLoading(message) {
  if (!networkStatus) return;

  networkStatus.hidden = false;
  networkStatus.textContent = message;
  if (taskListSection) {
    taskListSection.setAttribute("aria-busy", "true");
  }
}

/**
 * Quita el texto de espera cuando la petición ya ha terminado.
 * @returns {void}
 */
export function clearLoading() {
  if (!networkStatus) return;

  networkStatus.hidden = true;
  networkStatus.textContent = "";
  if (taskListSection) {
    taskListSection.removeAttribute("aria-busy");
  }
}

/**
 * Muestra el motivo de un 400, un 404, un 500 o un fallo de red.
 * @param {string} message
 * @returns {void}
 */
export function showError(message) {
  if (!networkError) return;

  networkError.hidden = false;
  networkError.textContent = message;
}

/**
 * Oculta el aviso de error antes de un nuevo intento.
 * @returns {void}
 */
export function clearError() {
  if (!networkError) return;

  networkError.hidden = true;
  networkError.textContent = "";
}

/**
 * Pinta la lista ya filtrada por tasksForView y actualiza las estadísticas.
 * @param {Task[]} tasks
 * @param {string} filter
 * @param {boolean} sortAlphabetically
 * @param {string} searchText
 * @returns {void}
 */
export function renderTasks(tasks, filter, sortAlphabetically = false, searchText = "") {
  if (!taskList || !templateItem) return;

  // Las estadísticas usan todas las tareas; el filtro solo afecta a la lista visible.
  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;
  const progress = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);
  const tasksToShow = tasksForView(tasks, filter, searchText, sortAlphabetically);
  const canReorder = canReorderView(filter, sortAlphabetically, searchText);
  const searchQuery = searchText.trim();
  // Se construyen las filas antes de reemplazar el contenido de la lista.
  const fragment = document.createDocumentFragment();

  for (const [index, task] of tasksToShow.entries()) {
    const taskItem = templateItem.cloneNode(true);
    taskItem.dataset.taskId = task.id;
    // El arrastre solo está disponible cuando se muestra la lista completa.
    taskItem.draggable = canReorder;
    taskItem.classList.toggle("cursor-grab", canReorder);

    const taskName = taskItem.querySelector(".task-name");
    const taskCheckbox = taskItem.querySelector('[data-action="toggle"]');
    const deleteButton = taskItem.querySelector('[data-action="delete"]');
    const editButton = taskItem.querySelector('[data-action="edit"]');
    const moveUpButton = taskItem.querySelector('[data-action="move-up"]');
    const moveDownButton = taskItem.querySelector('[data-action="move-down"]');
    if (!taskName || !taskCheckbox || !deleteButton || !editButton || !moveUpButton || !moveDownButton) {
      continue;
    }

    taskName.textContent = task.name;
    taskName.classList.toggle("line-through", task.completed);
    taskName.classList.toggle("text-text-secondary", task.completed);
    taskCheckbox.checked = task.completed;
    editButton.setAttribute("aria-label", `Editar tarea: ${task.name}`);
    deleteButton.setAttribute("aria-label", `Eliminar tarea: ${task.name}`);
    // Subir y Bajar permiten ordenar sin arrastrar y respetan los límites de la lista.
    moveUpButton.disabled = !canReorder || index === 0;
    moveDownButton.disabled = !canReorder || index === tasksToShow.length - 1;
    moveUpButton.setAttribute("aria-label", `Subir tarea: ${task.name}`);
    moveDownButton.setAttribute("aria-label", `Bajar tarea: ${task.name}`);

    fragment.append(taskItem);
  }

  taskList.replaceChildren(fragment);
  const hasNetworkError = Boolean(networkError && !networkError.hidden);
  emptyState.hidden = tasksToShow.length > 0 || hasNetworkError;
  if (tasksToShow.length === 0) {
    if (tasks.length === 0) {
      emptyState.textContent = "No hay tareas para mostrar. Añade una nueva tarea para comenzar.";
    } else if (searchQuery !== "") {
      emptyState.textContent = "Ninguna tarea coincide con la búsqueda.";
    } else if (filter === "pending") {
      emptyState.textContent = "No hay tareas pendientes.";
    } else {
      emptyState.textContent = "No hay tareas completadas.";
    }
  }

  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  });
  sortAlphabeticallyButton.setAttribute("aria-pressed", String(sortAlphabetically));

  totalTasks.textContent = tasks.length;
  pendingTasks.textContent = pendingCount;
  completedTasks.textContent = completedCount;
  progressBar.value = progress;
  progressPercentage.textContent = `${progress}%`;
}

/**
 * Pone el foco en el checkbox de la fila indicada. Si no existe, devuelve false.
 * @param {number} index
 * @returns {boolean}
 */
export function focusTaskAt(index) {
  if (!taskList || index < 0) {
    return false;
  }

  const checkbox = taskList.querySelectorAll('[data-action="toggle"]')[index];
  if (!checkbox) return false;

  checkbox.focus();
  return true;
}
