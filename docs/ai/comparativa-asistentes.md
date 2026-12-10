# Comparativa de asistentes de IA

## Objetivo

Evaluar los asistentes de IA ChatGPT y Claude en tareas relacionadas con el desarrollo del proyecto TaskFlow.

## Prueba 1: Explicación de conceptos

### Prompt

> *Explica qué es una arquitectura basada en componentes y cómo aplicarla en una aplicación de gestión de tareas desarrollada con JavaScript.*

### Resultado

#### ChatGPT

Explica qué es la arquitectura basada en componentes, cómo aplicarla a una aplicación de gestión de tareas, cómo organizar los archivos del proyecto, desarrolla un ejemplo práctico paso a paso, describe cómo se comunican los componentes, expone las ventajas de esta arquitectura y finaliza con una conclusión.

#### Claude

Explica qué es la arquitectura basada en componentes, sus principios clave y sus ventajas. Desarrolla un ejemplo práctico que incluye la descomposión de la interfaz, la decisión sobre dónde vive el estado, la implementación y la estructura de carpetas. Finaliza con las alternativas para escalar la solución y buenas prácticas de desarrollo.

### Conclusión

Al tratarse de una consulta explicativa, ambos asistentes cumplen el objetivo de  ilustrar la arquitectura modular, pero cada uno adopta un enfoque diferente:

- **ChatGPT destaca por su capacidad didáctica y por la claridad de la exposición:** Estructura la explicación como un tutorial paso a paso, incluyendo esquemas de carpetas y diagramas de flujo. Aunque su ejemplo en React mezcla conceptos (crea servicios que luego no usa en la vista), resulta más amigable y fácil de digerir para entender la teoría desde cero.

- **Claude destaca por su rigor técnico y coherencia:** Emplea JavaScript puro (sin depender de frameworks) para mostrar cómo funciona la arquitectura desde la base, manteniendo una relación exacta entre lo que explica en la teoría y lo que escribe en el código.

En conclusión, ChatGPT es mejor herramienta para introducir conceptos nuevos de forma visual y sencilla, mientras que Claude es más sólido para consolidar fundamentos técnicos con ejemplos coherentes y buenas prácticas.


## Prueba 2: Detección de errores

### Prompt

> *Estoy desarrollando la aplicación web de gestión de tareas TaskFlow en JavaScript, pero al intentar reordenar las tareas o marcarlas como completadas la lista se rompe y aparecen elementos duplicados o vacíos. Revisa este fragmento de código, identifica todos los errores que encuentres, explica por qué ocurren y dame el código corregido:*

~~~
function saveAndRender(nextTasks) {
  saveTasks(nextTasks);
  tasks = nextTasks;
  renderTasks(tasks, activeFilter);
}

function moveTask(taskId, targetTaskId, afterTarget) {
  if (activeFilter !== "all") return;

  const nextTasks = [...tasks];
  const taskIndex = nextTasks.findIndex((task) => task.id === taskId);
  if (taskIndex === -1) return;

  const [task] = nextTasks.slice(taskIndex, 1); 
  const targetIndex = nextTasks.findIndex((currentTask) => currentTask.id === targetTaskId);
  if (targetIndex === -1) return;

  nextTasks.splice(targetIndex + (afterTarget ? 1 : 0), 0, task);
  saveAndRender(nextTasks);
  focusTaskAt(nextTasks.findIndex((currentTask) => currentTask.id === taskId));
}

taskList.addEventListener("change", (event) => {
  const target = event.target;
  if (target.dataset.action !== "toggle") return;

  const taskItem = target.closest("[data-task-id]");
  const task = tasks.find((currentTask) => currentTask.id = taskItem.dataset.taskId);
  if (!task) return;

  const taskIndex = Array.from(taskList.children).indexOf(taskItem);
  const nextTasks = tasks.map((currentTask) => {
    currentTask === task ? { ...currentTask, completed: target.checked } : currentTask;
  });

  saveAndRender(nextTasks);
  if (!focusTaskAt(Math.min(taskIndex, taskList.children.length - 1))) {
    taskNameInput.focus();
  }
});

~~~

### Resultado

#### ChatGPT

- **Detección:** Identifica el 100% de los errores (`slice` vs `splice`, asignación `=` en `find()`, falta de `return` en `map()`), aunque desdobla el primer fallo en dos apartados distintos.
- **Mejoras preventivas:** Añade programación defensiva (`if (!taskItem) return`) para evitar mover una tarea sobre sí misma.
- **Valor añadido:** Destaca por su enfoque didáctico (incluye ejemplos aislados y una tabla causa-efecto) y cierra con una checklist de 7 pruebas funcionales (QA) para verificar manualmente la aplicación, además de consejos de arquitectura.

#### Claude

- **Detección:** Identifica el 100% de los errores de forma directa, concisa y sin redundancias, vinculando exactamente cada fallo con los síntomas descritos.
- **Mejoras preventivas:** Añade la misma comprobación de seguridad (`!taskItem`).
- **Valor añadido:** Aporta una visión más técnica y advierte sobre la necesidad de limpiar datos corruptos previos en `localStorage` y recomienda el uso de `crypto.randomUUID()` para generar IDs seguros.

### Conclusión

Ambos asistentes demuestran la misma eficacia técnica para localizar y corregir errores en JavaScript. 
La diferencia radica en su enfoque complementario: ChatGPT es más útil para entender el origen de los fallos paso a paso y validar la interfaz mediante pruebas manuales (QA), mientras que Claude es más directo y eficaz para prevenir efectos secundarios técnicos en el almacenamiento y la estructura del código.

## Prueba 3: Generar funciones desde lenguaje natural

### Prompt

> *Genera una función para permitir modificar tareas existentes mediante doble clic.*

### Resultado
#### ChatGPT

- **Integración y arquitectura:** Se adapta correctamente a la estructura de main.js y respeta los estilos visuales de Tailwind del proyecto.
- **Control de eventos y validaciones** Implementa guardado con `Enter`/`blur`, cancelación con `Escape`, validación de texto vacío `trim()`, prevención de doble guardado `finished = false` y bloqueo de ediciones simultáneas.
- **Valor añadido y limitaciones:** Destaca por una explicación muy estructurada paso a paso y sugiere mejoras visuales en `ui.js` (`title` y `cursor-text`), pero pasa por alto conflictos críticos de interacción con el resto de eventos de la fila (como el arrastre y el `<label>` del checkbox).

#### Claude

- **Integración y arquitectura:** Ofrece una solución autocontenida exclusivamente en main.js sin tocar otros archivos, manteniendo la inmutabilidad, los estilos de Tailwind y la coherencia con el resto de listeners.
- **Resolución avanzada de conflictos de UX/DOM:** Detecta y soluciona tres problemas complejos de navegador sin que se le pidan:
	1. Desactiva temporalmente `taskItem.draggable = false` para permitir seleccionar texto con el ratón dentro del `<input>`.
	2. Añade `preventDefault()` en `click` sobre `.task-name` para evitar que el doble clic dispare el `<label>` y marque/desmarque el checkbox antes de editar.
	3. Diferencia la gestión del foco (`restoreFocus`) entre teclado (`Enter`/`Escape`) y ratón (`blur`) para no robar el foco si el usuario hace clic fuera.
- **Valor añadido:** Incorpora soporte de teclado mediante la tecla F2 como alternativa accesible al doble clic y sugiere un botón explícito para dispositivos móviles.


### Conclusión

Ambos asistentes generan código funcional, bien estructurado y respetuoso con la arquitectura del proyecto, pero Claude demuestra una comprensión superior del comportamiento real del navegador y la experiencia de usuario. La propuesta de ChatGPT funciona a nivel lógico pero fallaría al interactuar con el Drag & Drop y el checkbox asociado al texto, Claude anticipa y resuelve todos los conflictos entre eventos del DOM y añade mejoras reales de accesibilidad.