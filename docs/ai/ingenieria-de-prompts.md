# Ingeniería de prompts y experimentos

## Experimento 1: Filtros

### Problema

Ampliar TaskFlow incorporando una nueva funcionalidad de ordenación alfabética para mejorar la organización visual de las tareas sin modificar la lógica principal de la aplicación. La aplicación ya permitía visualizar tareas y aplicar filtros básicos, pero no ofrecía ninguna forma de ordenar los elementos mostrados. 

### Resolución sin IA

Para implementar manualmente la funcionalidad habría sido necesario:

- Analizar la estructura actual de almacenamiento de tareas.
- Identificar el punto adecuado donde aplicar la ordenación.
- Diseñar un algoritmo de ordenación alfabética.
- Garantizar que la ordenación no afectase al funcionamiento de los filtros existentes.
- Verificar la compatibilidad con futuras funcionalidades de búsqueda y edición.


### Prompt

#### Rol

> Actúa como desarrollador Frontend especializado en JavaScript moderno, manipulación de arrays y organización de interfaces de usuario.

#### Ejemplos

Entrada:

> "Tengo una lista de tareas almacenadas en un array y quiero mostrarlas ordenadas por título."

Salida esperada:

> "Aplicar una ordenación alfabética utilizando localeCompare antes del renderizado, manteniendo intacta la estructura original de datos."

#### Consulta

> Amplía TaskFlow añadiendo una opción para ordenar las tareas alfabéticamente de la A a la Z. Utiliza JavaScript moderno, evita duplicar lógica existente y mantén la compatibilidad con los filtros actuales. Explica brevemente la solución propuesta.

### Resultado con IA

La IA generó:

- La lógica de ordenación alfabética utilizando localeCompare().
- La integración con el sistema de renderizado existente.
- Una solución reutilizable compatible con futuros filtros.
- Explicaciones sobre las ventajas de separar la ordenación de la presentación.


### Conclusión

La definición de un rol específico y un ejemplo previo permitió obtener una solución clara y fácil de integrar en el proyecto. La IA redujo considerablemente el tiempo necesario para implementar la funcionalidad y ayudó a mantener la coherencia con la estructura existente de TaskFlow, evitando modificaciones innecesarias en otras partes de la aplicación.

---

## Experimento 2: Búsqueda

### Problema

Incorporar un sistema de búsqueda en tiempo real que permita localizar tareas sin recargar la interfaz y manteniendo la compatibilidad con los filtros existentes. El diseño original de TaskFlow no contemplaba esta funcionalidad. 

### Resolución sin IA

Implementación manual:

- Crear un campo de búsqueda.
- Gestionar eventos de entrada.
- Diseñar el algoritmo de filtrado textual.
- Integrar búsqueda y filtros.
- Realizar pruebas de funcionamiento.

### Prompt

#### Rol

> Actúa como especialista en experiencia de usuario y aplicaciones web interactivas.

#### Ejemplos

Entrada:

> "El usuario escribe 'presu'."

Salida esperada:

> "Mostrar únicamente las tareas cuyo texto contenga esa cadena."

#### Consulta

> Implementa un sistema de búsqueda en tiempo real para TaskFlow que funcione conjuntamente con los filtros existentes y mantenga un buen rendimiento.

### Resultado con IA

La IA propuso:

- Evento input.
- Filtrado dinámico.
- Reutilización de lógica existente.
- Mejoras de usabilidad para la experiencia de búsqueda.

### Conclusión

El uso de un rol especializado en UX produjo respuestas más centradas en la experiencia de usuario y no únicamente en la implementación técnica.

---

## Experimento 3: Edición asistida

### Problema

Permitir modificar tareas existentes directamente desde la interfaz manteniendo la compatibilidad con el resto de funcionalidades de TaskFlow.

### Resolución sin IA

Implementación manual:

- Diseñar el flujo de edición.
- Crear el campo editable.
- Gestionar foco y teclado.
- Implementar validaciones.
- Actualizar almacenamiento y renderizado.

### Prompt

#### Rol

> Actúa como desarrollador JavaScript Senior especializado en accesibilidad, interacción con el DOM y experiencia de usuario.

#### Ejemplos

Entrada:

> "El usuario realiza doble clic sobre una tarea."

Salida esperada:

> "El texto se transforma en un campo editable que permite guardar con Enter y cancelar con Escape."

#### Consulta

> Implementa edición inline de tareas mediante doble clic. Debe ser accesible mediante teclado, validar entradas vacías y mantener compatibilidad con el resto de eventos existentes.

### Resultado con IA

La IA generó:

- Flujo completo de edición.
- Validaciones.
- Gestión de teclado.
- Identificación de posibles conflictos entre eventos.

### Conclusión

Este experimento mostró el mayor beneficio del few-shot prompting. Los ejemplos proporcionados permitieron que la IA entendiera exactamente el comportamiento esperado y entregara una solución mucho más cercana a los requisitos finales desde la primera iteración.

## Conclusión general

Los tres experimentos demuestran que la combinación de roles especializados y técnicas de few-shot prompting mejora notablemente la calidad de las respuestas generadas por IA. En todos los casos se obtuvo una reducción significativa del tiempo de diseño e implementación respecto a un desarrollo completamente manual, manteniendo el control sobre las decisiones técnicas tomadas durante la evolución de TaskFlow. Además, el uso de agentes personalizados permitió adaptar las respuestas al contexto específico del proyecto.