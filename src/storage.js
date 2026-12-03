const STORAGE_KEY = "taskflow.tasks";

export function loadTasks() {
  const serializedTasks = localStorage.getItem(STORAGE_KEY);
  if (serializedTasks === null) {
    return [];
  }

  const tasks = JSON.parse(serializedTasks);
  if (!Array.isArray(tasks)) {
    throw new Error("Los datos guardados de tareas deben ser una lista.");
  }

  return tasks;
}

export function saveTasks(tasks) {
  // LocalStorage solo guarda texto, así que convertimos la lista a JSON.
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
