import "./styles.css";
import { createTask } from "./task.js";
import { loadTasks, saveTasks } from "./storage.js";
import { focusTaskAt, renderTasks, taskList } from "./ui.js";

const form = document.querySelector("#new-task-form");
const taskNameInput = document.querySelector("#task-name");
const filterButtons = document.querySelectorAll("[data-filter]");
let tasks = loadTasks();
let activeFilter = "all";

// Guarda los cambios y vuelve a dibujar la lista con el filtro activo.
function saveAndRender(nextTasks) {
  saveTasks(nextTasks);
  tasks = nextTasks;
  renderTasks(tasks, activeFilter);
}

function moveTask(taskId, targetTaskId, afterTarget) {
  // Cambia la posición de una tarea y guarda el nuevo orden.
  // El orden se cambia en la vista completa para no desplazar tareas ocultas por un filtro.
  if (activeFilter !== "all") return;

  const nextTasks = [...tasks];
  const taskIndex = nextTasks.findIndex((task) => task.id === taskId);
  if (taskIndex === -1) return;

  const [task] = nextTasks.splice(taskIndex, 1);
  const targetIndex = nextTasks.findIndex((currentTask) => currentTask.id === targetTaskId);
  if (targetIndex === -1) return;

  nextTasks.splice(targetIndex + (afterTarget ? 1 : 0), 0, task);
  saveAndRender(nextTasks);
  focusTaskAt(nextTasks.findIndex((currentTask) => currentTask.id === taskId));
}

// El filtro cambia lo que se muestra, pero conserva todas las tareas.
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    renderTasks(tasks, activeFilter);
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = taskNameInput.value.trim();
  if (!name) {
    taskNameInput.setCustomValidity("Escribe un nombre para la tarea.");
    taskNameInput.reportValidity();
    return;
  }

  taskNameInput.setCustomValidity("");
  saveAndRender([...tasks, createTask(name)]);
  form.reset();
  taskNameInput.focus();
});

taskNameInput.addEventListener("input", () => {
  taskNameInput.setCustomValidity("");
});

// Los eventos se escuchan en la lista porque sus filas se crean de nuevo al renderizar.
taskList.addEventListener("change", (event) => {
  const target = event.target;
  if (target.dataset.action !== "toggle") {
    return;
  }

  const taskItem = target.closest("[data-task-id]");
  const task = tasks.find((currentTask) => currentTask.id === taskItem.dataset.taskId);
  if (!task) return;

  const taskIndex = Array.from(taskList.children).indexOf(taskItem);
  const nextTasks = tasks.map((currentTask) =>
    currentTask === task ? { ...currentTask, completed: target.checked } : currentTask,
  );
  saveAndRender(nextTasks);
  // El renderizado reemplaza el checkbox; se devuelve el foco a su posición.
  if (!focusTaskAt(Math.min(taskIndex, taskList.children.length - 1))) {
    taskNameInput.focus();
  }
});

taskList.addEventListener("click", (event) => {
  const target = event.target;
  // Subir y Bajar ofrecen una alternativa al arrastre con ratón.
  const moveButton = target.closest('[data-action="move-up"], [data-action="move-down"]');
  if (moveButton) {
    const taskItem = moveButton.closest("[data-task-id]");
    const taskIndex = tasks.findIndex((task) => task.id === taskItem.dataset.taskId);
    const direction = moveButton.dataset.action === "move-up" ? -1 : 1;
    const targetIndex = taskIndex + direction;
    if (targetIndex < 0 || targetIndex >= tasks.length) return;

    moveTask(
      taskItem.dataset.taskId,
      tasks[targetIndex].id,
      moveButton.dataset.action === "move-down",
    );
    return;
  }

  const deleteButton = target.closest('[data-action="delete"]');
  if (!deleteButton) return;

  const taskItem = deleteButton.closest("[data-task-id]");
  const taskIndex = Array.from(taskList.children).indexOf(taskItem);

  saveAndRender(tasks.filter((task) => task.id !== taskItem.dataset.taskId));

  // Si no quedan filas visibles, el foco vuelve al campo para crear una tarea.
  const nextTaskIndex = Math.min(taskIndex, taskList.children.length - 1);
  if (!focusTaskAt(nextTaskIndex)) {
    taskNameInput.focus();
  }
});

taskList.addEventListener("dragstart", (event) => {
  const taskItem = event.target.closest("[data-task-id]");
  if (activeFilter !== "all" || !taskItem) return;

  // DataTransfer lleva el ID de la tarea hasta el evento de soltar.
  event.dataTransfer.setData("text/plain", taskItem.dataset.taskId);
  event.dataTransfer.effectAllowed = "move";
  taskItem.classList.add("opacity-50");
});

taskList.addEventListener("dragover", (event) => {
  if (activeFilter !== "all" || !event.target.closest("[data-task-id]")) return;

  // Evita el comportamiento por defecto y permite soltar sobre otra tarea.
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
});

taskList.addEventListener("drop", (event) => {
  const targetItem = event.target.closest("[data-task-id]");
  const taskId = event.dataTransfer.getData("text/plain");
  if (activeFilter !== "all" || !taskId || !targetItem || taskId === targetItem.dataset.taskId) return;

  event.preventDefault();
  // La mitad de la fila indica si la tarea va antes o después de la seleccionada.
  const targetBounds = targetItem.getBoundingClientRect();
  const afterTarget = event.clientY > targetBounds.top + targetBounds.height / 2;
  moveTask(taskId, targetItem.dataset.taskId, afterTarget);
});

taskList.addEventListener("dragend", (event) => {
  const taskItem = event.target.closest("[data-task-id]");
  if (taskItem) {
    // Quita la opacidad temporal aunque se cancele el arrastre.
    taskItem.classList.remove("opacity-50");
  }
});

renderTasks(tasks, activeFilter);
