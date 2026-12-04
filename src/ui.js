const taskList = document.querySelector("#tasks");
const taskTemplate = document.querySelector("#task-template");
const emptyState = document.querySelector("#empty-state");
const templateItem = taskTemplate.content.firstElementChild;
const filterButtons = document.querySelectorAll("[data-filter]");
const totalTasks = document.querySelector("#total-tasks");
const pendingTasks = document.querySelector("#pending-tasks");
const completedTasks = document.querySelector("#completed-tasks");
const progressBar = document.querySelector("#progress-bar");
const progressPercentage = document.querySelector("#progress-percentage");

export { taskList };

export function renderTasks(tasks, filter) {
  // Las estadísticas usan todas las tareas; el filtro solo afecta a la lista visible.
  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;
  const progress = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);
  const visibleTasks = tasks.filter((task) => {
    if (filter === "pending") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });
  // Se construyen las filas antes de reemplazar el contenido de la lista.
  const fragment = document.createDocumentFragment();

  for (const [index, task] of visibleTasks.entries()) {
    const taskItem = templateItem.cloneNode(true);
    taskItem.dataset.taskId = task.id;
    // El arrastre solo está disponible cuando se muestra la lista completa.
    taskItem.draggable = filter === "all";
    taskItem.classList.toggle("cursor-grab", filter === "all");

    const taskName = taskItem.querySelector(".task-name");
    const taskCheckbox = taskItem.querySelector('[data-action="toggle"]');
    const deleteButton = taskItem.querySelector('[data-action="delete"]');
    const moveUpButton = taskItem.querySelector('[data-action="move-up"]');
    const moveDownButton = taskItem.querySelector('[data-action="move-down"]');

    taskName.textContent = task.name;
    taskName.classList.toggle("line-through", task.completed);
    taskName.classList.toggle("text-text-secondary", task.completed);
    taskCheckbox.checked = task.completed;
    deleteButton.setAttribute("aria-label", `Eliminar tarea: ${task.name}`);
    // Subir y Bajar permiten ordenar sin arrastrar y respetan los límites de la lista.
    moveUpButton.disabled = filter !== "all" || index === 0;
    moveDownButton.disabled = filter !== "all" || index === visibleTasks.length - 1;
    moveUpButton.setAttribute("aria-label", `Subir tarea: ${task.name}`);
    moveDownButton.setAttribute("aria-label", `Bajar tarea: ${task.name}`);

    fragment.append(taskItem);
  }

  taskList.replaceChildren(fragment);
  emptyState.hidden = visibleTasks.length > 0;
  if (visibleTasks.length === 0) {
    if (tasks.length === 0) {
      emptyState.textContent = "No hay tareas para mostrar. Añade una nueva tarea para comenzar.";
    } else if (filter === "pending") {
      emptyState.textContent = "No hay tareas pendientes.";
    } else {
      emptyState.textContent = "No hay tareas completadas.";
    }
  }

  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  });

  totalTasks.textContent = tasks.length;
  pendingTasks.textContent = pendingCount;
  completedTasks.textContent = completedCount;
  progressBar.value = progress;
  progressPercentage.textContent = `${progress}%`;
}

export function focusTaskAt(index) {
  if (index < 0) {
    return false;
  }

  const checkbox = taskList.querySelectorAll('[data-action="toggle"]')[index];
  if (!checkbox) return false;

  checkbox.focus();
  return true;
}
