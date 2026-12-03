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

renderTasks(tasks, activeFilter);
