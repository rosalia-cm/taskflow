# Flujo de trabajo con Cursor (Grok Build)

## Objetivo

Evaluar el impacto de Cursor, ahora llamado Grok Build, sobre el desarrollo del proyecto TaskFlow, analizando las funcionalidades de IA integradas y su influencia en la productividad, el mantenimiento del código y la organización del proyecto.

## Instalación

Grok Build se instaló como entorno de desarrollo principal para el proyecto TaskFlow, permitiendo acceder a funcionalidades de asistencia mediante IA directamente desde el editor.

Además, se exploró el sistema de agentes personalizados mediante la creación de un agente denominado "TaskFlow Assistant", orientado al aprendizaje guiado, la arquitectura de aplicaciones web y las buenas prácticas de desarrollo.

## Funcionalidades utilizadas

### Chat contextual

#### Uso

Se realizaron consultas sobre:

- Arquitectura del proyecto.
- Organización de carpetas.
- Resolución de errores.
- Buenas prácticas de JavaScript.
- Documentación técnica.

#### Resultado

El acceso al contexto completo del proyecto permitió obtener respuestas relacionadas con los archivos abiertos y la estructura real de la aplicación, reduciendo la necesidad de copiar y pegar fragmentos de código manualmente. La utilidad fue especialmente significativa durante la organización de la estructura de TaskFlow.

### Edición inline

#### Uso

Se empleó para:

- Modificar archivos existentes.
- Corregir errores.
- Actualizar documentación.
- Refactorizar fragmentos de código.

#### Resultado

Grok Build mostró las modificaciones propuestas mediante una interfaz de comparación visual antes de aplicar los cambios. Esto permitió verificar las diferencias generadas por la IA y mantener el control sobre el código incorporado al proyecto.

### Composer (alternativa Grok 4.7)

En la app de escritorio, con el plan gratuito, la interfaz del editor ya no muestra Composer como opción seleccionable en el menú del chat. Cuando envías un mensaje en el chat, el sistema puede usar internamente Composer según la tarea, pero no te permite fijarlo manualmente sin adquirir un plan de pago.
Como alternativa se ha utilizado el único modelo disponible: Grok 4.7.

#### Uso

Se utilizó para realizar cambios relacionados en varios archivos del proyecto de manera coordinada.

#### Resultado

Facilitó tareas que requerían modificaciones simultáneas entre archivos de configuración, código fuente y documentación. Esta funcionalidad resultó especialmente útil para mantener la coherencia de la estructura general del proyecto.

### Atajos de teclado

Los atajos utilizados con mayor frecuencia fueron:

| Acción | Atajo |
|----------|----------|
| Nueva pestaña de chat | Ctrl + T |
| Buscar archivos | Ctrl + P |
| Paleta de comandos | Ctrl + Shift + P |
| Configuraciones generales | Ctrl + , |
| Aceptar todos los cambios| Ctrl + Enter|
| Rechazaar todos los cambios | Ctrl + Shift + Backspace |
| Añadir código seleccionado como contexto | Ctrl + K |
| @-mentions: contexto específico | @ |
| Comandos de acceso directo | / |

El uso habitual de estos atajos permitió reducir el tiempo invertido en navegación y acceso a funcionalidades de IA.

### Ejemplos de mejora de productividad

#### Creación de agentes personalizados

Se configuró el agente "TaskFlow Assistant", especializado en desarrollo web, arquitectura y buenas prácticas, con el objetivo de proporcionar asistencia adaptada al contexto del proyecto. 

#### Gestión de archivos y estructura

La IA facilitó la comprensión y organización de la estructura de carpetas del proyecto, incluyendo directorios de código fuente, recursos gráficos, documentación y configuración. 

#### Resolución de incidencias

Durante la configuración del entorno de desarrollo se utilizó Grok Build para diagnosticar problemas relacionados con la ejecución de comandos npm en PowerShell y proponer posibles soluciones. 

#### Validación del proyecto

La herramienta también se empleó para revisar el proceso de compilación y validar que la aplicación generaba correctamente la versión de producción antes del despliegue. 

### Conclusión

En las pruebas realizadas, Grok Build demostró ser una herramienta eficaz para trabajar con el contexto completo del proyecto. Funcionalidades como la edición inline, la creación de agentes personalizados y las operaciones sobre múltiples archivos facilitaron tareas de análisis, refactorización y mantenimiento durante el desarrollo de TaskFlow.

Como aspecto a tener en cuenta, durante las pruebas se percibió que la cuota disponible en el plan gratuito podía agotarse con relativa rapidez cuando se utilizaban funciones avanzadas orientadas a agentes y modificaciones multiarchivo. Por este motivo, una estrategia efectiva consiste en combinar Grok Build con otras herramientas de asistencia para las tareas más rutinarias y reservar sus funciones avanzadas para procesos de refactorización, análisis global del proyecto y cambios que afecten a múltiples archivos.
