import "./styles.css";
import { createTask, deleteTask, fetchTasks, reorderTasks, updateTask } from "./api/client.js";
import { canReorderView, moveTaskBeforeOrAfter } from "./task.js";
import {
  clearError,
  clearLoading,
  focusTaskAt,
  renderTasks,
  showError,
  showLoading,
  taskList,
} from "./ui.js";

/**
 * @typedef {import("./task.js").Task} Task
 */

const form = document.querySelector("#new-task-form");
const taskNameInput = document.querySelector("#task-name");
const submitButton = form ? form.querySelector("button[type='submit']") : null;
const filterButtons = document.querySelectorAll("[data-filter]");
let tasks = [];
let activeFilter = "all";
let sortAlphabetically = false;
let searchText = "";
// Evita que el blur de Escape o de un guardado vuelva a guardar la misma edición.
let editActionInProgress = false;
// Una sola petición a la vez: el formulario no vuelve a enviarse mientras viaja.
let requestInProgress = false;
const sortAlphabeticallyButton = document.querySelector("#sort-alphabetically");
const searchInput = document.querySelector("#task-search");
// Sin estos nodos no se registran eventos: un querySelector null no tiene addEventListener.
const pageIsReady = Boolean(
  form && taskNameInput && taskList && sortAlphabeticallyButton && searchInput,
);

/**
 * Dibuja la lista con el filtro, la búsqueda y el orden que hay ahora mismo.
 * @returns {void}
 */
function renderCurrentView() {
  renderTasks(tasks, activeFilter, sortAlphabetically, searchText);
}

/**
 * @param {boolean} disabled
 * @returns {void}
 */
function setSubmitDisabled(disabled) {
  if (!submitButton) return;

  submitButton.disabled = disabled;
}

/**
 * El fallo de red de fetch es un TypeError. El resto llega con el texto del API.
 * @param {unknown} error
 * @returns {string}
 */
function messageFromError(error) {
  if (error instanceof TypeError) {
    return "No se ha podido conectar con el servidor.";
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Error interno del servidor.";
}

/**
 * Ejecuta una petición y muestra carga o error. No cambia la lista: eso lo hace quien llama si ok es true.
 * Si ya hay otra petición, devuelve skipped para no deshacer el cambio en curso.
 * @template T
 * @param {string} loadingMessage
 * @param {() => Promise<T>} action
 * @returns {Promise<{ok: true, value: T} | {ok: false, skipped: boolean}>}
 */
async function runRequest(loadingMessage, action) {
  if (requestInProgress) {
    return { ok: false, skipped: true };
  }

  requestInProgress = true;
  clearError();
  showLoading(loadingMessage);
  setSubmitDisabled(true);

  try {
    const value = await action();
    clearLoading();
    return { ok: true, value };
  } catch (error) {
    clearLoading();
    showError(messageFromError(error));
    return { ok: false, skipped: false };
  } finally {
    requestInProgress = false;
    setSubmitDisabled(false);
  }
}

/**
 * Si la petición falló de verdad, vuelve a pintar la lista que sigue en memoria.
 * @param {{ok: boolean, skipped?: boolean}} result
 * @returns {boolean}
 */
function keepPreviousTasks(result) {
  if (result.ok) return false;

  if (!result.skipped) {
    renderCurrentView();
  }

  return true;
}

/**
 * El arrastre y Subir/Bajar solo valen si la vista muestra el orden guardado.
 * @returns {boolean}
 */
function canReorderTasks() {
  return canReorderView(activeFilter, sortAlphabetically, searchText);
}

/**
 * El orden se cambia en la vista completa para no desplazar tareas ocultas por un filtro.
 * Si no se puede reordenar, no guarda nada.
 * @param {string} taskId
 * @param {string} targetTaskId
 * @param {boolean} placeAfter True si la tarea queda después del destino.
 * @returns {void}
 */
async function moveTask(taskId, targetTaskId, placeAfter) {
  if (!canReorderTasks()) return;

  const updatedTasks = moveTaskBeforeOrAfter(tasks, taskId, targetTaskId, placeAfter);
  if (updatedTasks === tasks) return;

  const focusIndex = updatedTasks.findIndex((task) => task.id === taskId);
  const result = await runRequest("Guardando el orden…", () =>
    reorderTasks(updatedTasks.map((task) => task.id)),
  );
  if (keepPreviousTasks(result)) return;

  tasks = result.value;
  renderCurrentView();
  focusTaskAt(focusIndex);
}

if (pageIsReady) {
  // El filtro cambia lo que se muestra, pero conserva todas las tareas.
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      renderCurrentView();
    });
  });

  // Ordenar A-Z cambia la vista. No reescribe el array guardado.
  sortAlphabeticallyButton.addEventListener("click", () => {
    sortAlphabetically = !sortAlphabetically;
    renderCurrentView();
  });

  // Cada tecla filtra la vista. No guarda nada ni recarga la página.
  searchInput.addEventListener("input", () => {
    searchText = searchInput.value;
    renderCurrentView();
  });

  // El formulario añade una nueva tarea al final de la lista.
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = taskNameInput.value.trim();
    if (!name) {
      taskNameInput.setCustomValidity("Escribe un nombre para la tarea.");
      taskNameInput.reportValidity();
      return;
    }

    taskNameInput.setCustomValidity("");
    const result = await runRequest("Guardando la tarea…", () => createTask(name));
    if (keepPreviousTasks(result)) return;

    tasks = [...tasks, result.value];
    renderCurrentView();
    form.reset();
    taskNameInput.focus();
  });

  // El input borra el mensaje de error cuando el usuario empieza a escribir.
  taskNameInput.addEventListener("input", () => {
    taskNameInput.setCustomValidity("");
  });
}


// EDITAR EL NOMBRE

/**
 * El doble clic y el botón Editar abren el mismo campo sobre el nombre actual.
 * Si la fila ya se está editando, no hace nada.
 * @param {HTMLElement|null} taskItem
 * @returns {void}
 */
function beginEditing(taskItem) {
  if (!taskItem || taskItem.querySelector(".task-name-input")) return;

  const taskName = taskItem.querySelector(".task-name");
  if (!taskName) return;

  const originalName = taskName.textContent;
  const input = document.createElement("input");
  input.type = "text";
  input.className = "task-name-input min-w-40 w-full flex-1 rounded-lg border border-[#d9d9d9] px-3 py-3 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
  input.value = originalName;
  input.dataset.originalName = originalName;
  input.setAttribute("aria-label", `Nuevo nombre de la tarea: ${originalName}`);
  input.autocomplete = "off";

  const checkbox = taskItem.querySelector('[data-action="toggle"]');
  if (!checkbox) return;

  checkbox.setAttribute("aria-label", originalName);

  taskName.replaceWith(input);
  // Mientras el campo está abierto, esa fila no se puede arrastrar.
  taskItem.draggable = false;
  taskItem.classList.remove("cursor-grab");
  input.focus();
  input.select();
}

/**
 * Vuelve a pintar el nombre en la misma fila, sin guardar ni rehacer toda la lista.
 * @param {HTMLElement|null} taskItem
 * @param {string} originalName
 * @returns {void}
 */
function restoreTaskName(taskItem, originalName) {
  if (!taskItem) return;

  const input = taskItem.querySelector(".task-name-input");
  if (!input) return;

  const checkbox = taskItem.querySelector('[data-action="toggle"]');
  if (!checkbox) return;

  const task = tasks.find((currentTask) => currentTask.id === taskItem.dataset.taskId);
  const taskName = document.createElement("span");
  taskName.className = "task-name min-w-0 wrap-break-word";
  taskName.textContent = originalName;
  if (task && task.completed) {
    taskName.classList.add("line-through", "text-text-secondary");
  }

  input.replaceWith(taskName);
  checkbox.removeAttribute("aria-label");

  const canReorder = canReorderTasks();
  taskItem.draggable = canReorder;
  taskItem.classList.toggle("cursor-grab", canReorder);
}

/**
 * Cierra el editor y deja el nombre que ya estaba guardado.
 * @param {HTMLInputElement} input
 * @param {boolean} moveFocusToTask Si es true, el foco vuelve al checkbox.
 * @returns {void}
 */
function cancelEditing(input, moveFocusToTask) {
  if (editActionInProgress || !input.isConnected) return;

  const taskItem = input.closest("[data-task-id]");
  if (!taskItem) return;

  const checkbox = taskItem.querySelector('[data-action="toggle"]');
  if (!checkbox) return;

  editActionInProgress = true;
  restoreTaskName(taskItem, input.dataset.originalName);
  editActionInProgress = false;

  if (moveFocusToTask) {
    checkbox.focus();
  }
}

/**
 * Enter y blur guardan. Un nombre vacío no se guarda y no borra la tarea.
 * @param {HTMLInputElement} input
 * @param {boolean} fromBlur True cuando el guardado llega al salir del campo.
 * @returns {void}
 */
async function saveEditing(input, fromBlur) {
  if (editActionInProgress || !input.isConnected) return;

  const trimmedName = input.value.trim();
  const originalName = input.dataset.originalName;

  if (!trimmedName) {
    if (fromBlur) {
      cancelEditing(input, false);
      return;
    }

    input.setCustomValidity("El nombre de la tarea no puede estar vacío.");
    input.reportValidity();
    input.focus();
    return;
  }

  input.setCustomValidity("");

  if (trimmedName === originalName) {
    cancelEditing(input, !fromBlur);
    return;
  }

  const taskItem = input.closest("[data-task-id]");
  if (!taskItem || !taskItem.dataset.taskId) return;

  const taskId = taskItem.dataset.taskId;

  editActionInProgress = true;
  const result = await runRequest("Guardando la tarea…", () => updateTask(taskId, { name: trimmedName }));
  if (!result.ok) {
    if (!result.skipped) {
      renderCurrentView();
    }
    editActionInProgress = false;
    return;
  }

  tasks = tasks.map((task) => (task.id === result.value.id ? result.value : task));
  renderCurrentView();
  editActionInProgress = false;

  const visibleIndex = Array.from(taskList.children).findIndex(
    (item) => item.dataset.taskId === taskId,
  );
  if (!focusTaskAt(visibleIndex)) {
    if (searchText.trim() !== "") {
      searchInput.focus();
    } else {
      taskNameInput.focus();
    }
  }
}

// COMPLETAR UNA TAREA O VOLVER A PENDIENTE

if (pageIsReady) {
  // Los eventos se escuchan en la lista porque sus filas se crean de nuevo al renderizar.
  taskList.addEventListener("change", async (event) => {
    const toggleInput = event.target;
    if (toggleInput.dataset.action !== "toggle") {
      return;
    }

    const taskItem = toggleInput.closest("[data-task-id]");
    if (!taskItem) return;

    const taskToToggle = tasks.find((task) => task.id === taskItem.dataset.taskId);
    if (!taskToToggle) return;

    const taskIndex = Array.from(taskList.children).indexOf(taskItem);
    const result = await runRequest("Guardando la tarea…", () =>
      updateTask(taskToToggle.id, { completed: toggleInput.checked }),
    );
    if (keepPreviousTasks(result)) return;

    tasks = tasks.map((task) => (task.id === result.value.id ? result.value : task));
    renderCurrentView();
    // El renderizado reemplaza el checkbox; se devuelve el foco a su posición.
    if (!focusTaskAt(Math.min(taskIndex, taskList.children.length - 1))) {
      taskNameInput.focus();
    }
  });
}

// BOTONES DE EDITAR, SUBIR, BAJAR Y ELIMINAR

/**
 * Abre el editor de la fila a la que pertenece el botón Editar.
 * @param {HTMLButtonElement} editButton
 * @returns {void}
 */
function openTaskEditor(editButton) {
  beginEditing(editButton.closest("[data-task-id]"));
}

/**
 * Subir y Bajar ofrecen una alternativa al arrastre con ratón.
 * Si la tarea ya está en el extremo, no se mueve.
 * @param {HTMLButtonElement} moveButton
 * @returns {void}
 */
function reorderFromButton(moveButton) {
  const taskItem = moveButton.closest("[data-task-id]");
  if (!taskItem) return;

  const taskIndex = tasks.findIndex((task) => task.id === taskItem.dataset.taskId);
  if (taskIndex === -1) return;

  const direction = moveButton.dataset.action === "move-up" ? -1 : 1;
  const neighborIndex = taskIndex + direction;
  if (neighborIndex < 0 || neighborIndex >= tasks.length) return;

  moveTask(
    taskItem.dataset.taskId,
    tasks[neighborIndex].id,
    moveButton.dataset.action === "move-down",
  );
}

/**
 * Elimina la tarea del botón pulsado. Si el id no está, no cambia la lista.
 * @param {HTMLButtonElement} deleteButton
 * @returns {void}
 */
async function deleteFromButton(deleteButton) {
  const taskItem = deleteButton.closest("[data-task-id]");
  if (!taskItem || !taskItem.dataset.taskId) return;

  const taskId = taskItem.dataset.taskId;
  const taskIndex = Array.from(taskList.children).indexOf(taskItem);
  const result = await runRequest("Eliminando la tarea…", () => deleteTask(taskId));
  if (keepPreviousTasks(result)) return;

  tasks = tasks.filter((task) => task.id !== taskId);
  renderCurrentView();

  // Si no quedan filas visibles, el foco vuelve al campo para crear una tarea.
  const nextTaskIndex = Math.min(taskIndex, taskList.children.length - 1);
  if (!focusTaskAt(nextTaskIndex)) {
    taskNameInput.focus();
  }
}

if (pageIsReady) {
  taskList.addEventListener("click", (event) => {
    const clickedElement = event.target;
    const editButton = clickedElement.closest('[data-action="edit"]');
    if (editButton) {
      openTaskEditor(editButton);
      return;
    }
  
    const moveButton = clickedElement.closest('[data-action="move-up"], [data-action="move-down"]');
    if (moveButton) {
      reorderFromButton(moveButton);
      return;
    }
  
    const deleteButton = clickedElement.closest('[data-action="delete"]');
    if (!deleteButton) return;
  
    deleteFromButton(deleteButton);
  });
  
  // ARRASTRAR TAREAS
  
  // Guarda el identificador de la tarea arrastrada.
  taskList.addEventListener("dragstart", (event) => {
    const taskItem = event.target.closest("[data-task-id]");
    // El campo de edición no debe iniciar un arrastre.
    if (event.target.closest(".task-name-input") || taskItem?.querySelector(".task-name-input")) {
      event.preventDefault();
      return;
    }
    if (!canReorderTasks() || !taskItem) return;
  
    // DataTransfer lleva el ID de la tarea hasta el evento de soltar.
    event.dataTransfer.setData("text/plain", taskItem.dataset.taskId);
    event.dataTransfer.effectAllowed = "move";
    taskItem.classList.add("opacity-50");
  });
  
  // Permite soltar sobre otra fila.
  taskList.addEventListener("dragover", (event) => {
    if (!canReorderTasks() || !event.target.closest("[data-task-id]")) return;
  
    // Evita el comportamiento por defecto y permite soltar sobre otra tarea.
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  });
  
  // Calcula si la tarea se soltará antes o después de la seleccionada según la posición del ratón.
  taskList.addEventListener("drop", (event) => {
    const targetItem = event.target.closest("[data-task-id]");
    const taskId = event.dataTransfer.getData("text/plain");
    if (!canReorderTasks() || !taskId || !targetItem || taskId === targetItem.dataset.taskId) return;
  
    event.preventDefault();
    // La mitad de la fila indica si la tarea va antes o después de la seleccionada.
    const targetBounds = targetItem.getBoundingClientRect();
    const afterTarget = event.clientY > targetBounds.top + targetBounds.height / 2;
    moveTask(taskId, targetItem.dataset.taskId, afterTarget);
  });
  
  // Elimina el efecto visual del arrastre.
  taskList.addEventListener("dragend", (event) => {
    const taskItem = event.target.closest("[data-task-id]");
    if (taskItem) {
      // Quita la opacidad temporal aunque se cancele el arrastre.
      taskItem.classList.remove("opacity-50");
    }
  });
  
  // El nombre vive dentro del label. Si no se cancela el mousedown, el navegador
  // trata el clic como un clic en el checkbox y, al volver a pintar la fila, el doble clic se pierde.
  taskList.addEventListener("mousedown", (event) => {
    const taskName = event.target.closest(".task-name");
    if (!taskName) return;
  
    event.preventDefault();
    if (event.detail === 2) {
      beginEditing(taskName.closest("[data-task-id]"));
    }
  });
  
  // El clic en el nombre o en el campo tampoco debe activar el checkbox.
  taskList.addEventListener("click", (event) => {
    const target = event.target;
    if (!target.closest(".task-name") && !target.classList.contains("task-name-input")) return;
    event.preventDefault();
  }, true);
  
  taskList.addEventListener("dblclick", (event) => {
    const taskName = event.target.closest(".task-name");
    if (!taskName) return;
  
    event.preventDefault();
    beginEditing(taskName.closest("[data-task-id]"));
  });
  
  taskList.addEventListener("keydown", (event) => {
    const input = event.target.closest(".task-name-input");
    if (!input) return;
  
    if (event.key === "Enter") {
      event.preventDefault();
      saveEditing(input, false);
    }
  
    if (event.key === "Escape") {
      event.preventDefault();
      cancelEditing(input, true);
    }
  });
  
  // blur no burbujea; focusout sí, y así la lista sigue siendo quien escucha.
  taskList.addEventListener("focusout", (event) => {
    const input = event.target;
    if (!input.classList || !input.classList.contains("task-name-input")) return;
    if (editActionInProgress || !input.isConnected) return;
  
    saveEditing(input, true);
  });
  
  taskList.addEventListener("input", (event) => {
    if (!event.target.classList.contains("task-name-input")) return;
    event.target.setCustomValidity("");
  });
  
  // La lista inicial llega del API. Hasta entonces el texto de carga ya está en la página.
  loadTasksFromServer();
}

/**
 * Pide las tareas al arrancar. Si el servidor no responde, la lista queda vacía y se muestra el error.
 * @returns {Promise<void>}
 */
async function loadTasksFromServer() {
  const loaded = await runRequest("Cargando tareas…", fetchTasks);
  if (loaded.ok) {
    tasks = loaded.value;
  }
  renderCurrentView();
}
