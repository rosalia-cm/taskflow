const API_BASE_URL = "http://localhost:3000/api/v1/tasks";

/**
 * @typedef {import("../task.js").Task} Task
 */

/**
 * Lee el JSON de la respuesta. Si el estado no es correcto, lanza un Error con el texto del servidor.
 * Un 204 no tiene cuerpo.
 * @param {Response} response
 * @returns {Promise<*>}
 */
async function parseResponse(response) {
  if (response.status === 204) {
    return null;
  }

  let body = null;
  try {
    const text = await response.text();
    body = text ? JSON.parse(text) : null;
  } catch (error) {
    body = null;
  }

  if (!response.ok) {
    const message = body && typeof body.error === "string" ? body.error : "Error interno del servidor.";
    throw new Error(message);
  }

  return body;
}

/**
 * @param {string} id
 * @returns {string}
 */
function taskUrl(id) {
  return `${API_BASE_URL}/${encodeURIComponent(id)}`;
}

/**
 * @returns {Promise<Task[]>}
 */
export async function fetchTasks() {
  const response = await fetch(API_BASE_URL);
  const tasks = await parseResponse(response);
  return Array.isArray(tasks) ? tasks : [];
}

/**
 * @param {string} name
 * @returns {Promise<Task>}
 */
export async function createTask(name) {
  const response = await fetch(API_BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });

  return parseResponse(response);
}

/**
 * @param {string} id
 * @param {{name?: string, completed?: boolean}} changes
 * @returns {Promise<Task>}
 */
export async function updateTask(id, changes) {
  const response = await fetch(taskUrl(id), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(changes),
  });

  return parseResponse(response);
}

/**
 * @param {string} id
 * @returns {Promise<void>}
 */
export async function deleteTask(id) {
  const response = await fetch(taskUrl(id), { method: "DELETE" });
  await parseResponse(response);
}

/**
 * @param {string[]} ids
 * @returns {Promise<Task[]>}
 */
export async function reorderTasks(ids) {
  const response = await fetch(`${API_BASE_URL}/order`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
  });

  const tasks = await parseResponse(response);
  return Array.isArray(tasks) ? tasks : [];
}
