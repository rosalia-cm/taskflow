const taskService = require("../services/task.service");

/**
 * Un nombre válido es un texto que, recortado, no queda vacío.
 * @param {*} name
 * @returns {boolean}
 */
function isValidName(name) {
  return typeof name === "string" && name.trim().length >= 1;
}

/**
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @returns {void}
 */
function getAllTasks(req, res) {
  res.status(200).json(taskService.getAllTasks());
}

/**
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @returns {void}
 */
function createTask(req, res, next) {
  try {
    const name = req.body && req.body.name;
    if (!isValidName(name)) {
      res.status(400).json({ error: "El nombre es obligatorio." });
      return;
    }

    const newTask = taskService.createTask({ name: name.trim() });
    res.status(201).json(newTask);
  } catch (error) {
    next(error);
  }
}

/**
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @returns {void}
 */
function updateTask(req, res, next) {
  try {
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      res.status(400).json({ error: "Indica el nombre o el estado de la tarea." });
      return;
    }

    const hasName = Object.prototype.hasOwnProperty.call(body, "name");
    const hasCompleted = Object.prototype.hasOwnProperty.call(body, "completed");
    if (!hasName && !hasCompleted) {
      res.status(400).json({ error: "Indica el nombre o el estado de la tarea." });
      return;
    }

    if (hasName && !isValidName(body.name)) {
      res.status(400).json({ error: "El nombre es obligatorio." });
      return;
    }

    if (hasCompleted && typeof body.completed !== "boolean") {
      res.status(400).json({ error: "El estado completado debe ser verdadero o falso." });
      return;
    }

    const changes = {};
    if (hasName) {
      changes.name = body.name.trim();
    }
    if (hasCompleted) {
      changes.completed = body.completed;
    }

    const updatedTask = taskService.updateTask(req.params.id, changes);
    res.status(200).json(updatedTask);
  } catch (error) {
    next(error);
  }
}

/**
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @returns {void}
 */
function deleteTask(req, res, next) {
  try {
    taskService.deleteTask(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

/**
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @returns {void}
 */
function reorderTasks(req, res, next) {
  try {
    const ids = req.body && req.body.ids;
    if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string" || id.trim() === "")) {
      res.status(400).json({ error: "El orden debe ser una lista de identificadores." });
      return;
    }

    const orderedTasks = taskService.reorderTasks(ids);
    res.status(200).json(orderedTasks);
  } catch (error) {
    if (error.message === "INVALID_ORDER") {
      res.status(400).json({ error: "El orden no coincide con las tareas existentes." });
      return;
    }

    next(error);
  }
}

module.exports = {
  getAllTasks,
  createTask,
  updateTask,
  deleteTask,
  reorderTasks,
};
