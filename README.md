# TaskFlow

Aplicación web de gestión de tareas. El navegador muestra la interfaz y un servidor Node.js guarda las tareas en memoria y responde por HTTP.

## Funcionalidades

- Crear tareas.
- Completar tareas.
- Editar el nombre.
- Eliminar tareas.
- Filtrar, buscar y ordenar la vista.
- Reordenar la lista guardada arrastrando o con Subir y Bajar.
- Estados de carga, éxito y error cuando la interfaz habla con el API.
- Controles operables con teclado y estados accesibles con ARIA.
- Diseño responsive.

## Tecnologías

- HTML5, CSS3 y JavaScript en el navegador, con Tailwind CSS y Vite.
- Node.js y Express en el servidor.
- CORS, dotenv y nodemon.
- Git y Vercel para el frontend.

## Arquitectura

El frontend y el API son dos proyectos. El de la raíz usa módulos ES y Vite. `server/` tiene su propio `package.json` y usa CommonJS (`require`) para no mezclarlo con `"type": "module"` del cliente.


```text
TaskFlow/
├── docs/                                 Documentación que no ejecuta la aplicación.
│   ├── ai/                               Apuntes del trabajo con asistentes.
│   └── backend-api.md                    Qué son Axios, Postman, Sentry y Swagger.
│
├── server/                               API de Node.js y Express, con su propio package.json (CommonJS).
│   ├── src/
│   │   ├── config/
│   │   │   └── env.js                    Carga el .env y aborta el arranque si no existe PORT.
│   │   ├── controllers/
│   │   │   └── task.controller.js        Valida el cuerpo de la petición y elige el código HTTP.
│   │   ├── routes/
│   │   │   └── task.routes.js            Asocia cada verbo y cada URL con un controlador.
│   │   ├── services/
│   │   │   └── task.service.js           Crea, actualiza, borra y reordena las tareas en un array en memoria.
│   │   └── index.js                      Crea la aplicación Express, registra los middlewares y abre el puerto.
│   ├── .env                              Puerto local. Git no lo sube.
│   ├── .env.example                      Misma variable, sin valores secretos, para quien clone el repositorio.
│   ├── package-lock.json                 Dependencias y el script npm run dev (nodemon).
│   └── package.json                      Versiones exactas instaladas en el servidor.
│
├── src/                                  Código del navegador, en módulos ES.
│   ├── api/
│   │   └── client.js                     Llamadas fetch al API: listar, crear, actualizar, borrar y reordenar.
│   ├── assets/img                        Imágenes estáticas. Ahora solo el logo.
│   ├── main.js                           Eventos de la página y cuándo se llama al API.
│   ├── styles.css                        Tailwind y los colores y la fuente del tema.
│   ├── task.js                           Filtro, búsqueda, orden A-Z y cálculo del nuevo orden al mover una tarea.
│   └── ui.js                             Pinta la lista, las estadísticas y los estados de carga y error.
│
├── .gitignore                            Archivos que Git ignora: node_modules, dist, .vite y .env.
├── index.html                            Página única: formulario, lista, estadísticas y el script de arranque.
├── package.json                          Dependencias del frontend y los scripts de Vite.
├── package-lock.json                     Versiones exactas instaladas en el cliente.
├── README.md                             Cómo está hecha la aplicación y cómo se arranca.
└── vite.config.js                        Configuración de Vite y el plugin de Tailwind.
```



Las peticiones cruzan tres capas, siempre en el mismo sentido:

1. **Rutas.** Solo escuchan la URL y el verbo. No deciden nada.
2. **Controladores.** Leen `req.body` y `req.params`, rechazan datos inválidos con HTTP 400 y eligen el código de respuesta.
3. **Servicio.** No conoce Express ni `req`/`res`. Crea, actualiza, borra y reordena el array `tasks`. Si el id no existe, lanza `Error('NOT_FOUND')`.

El array vive en el proceso de Node. Al parar o reiniciar el servidor, la lista se vacía.

## Middlewares

Express recorre una cadena de responsabilidad. Cada función recibe `req`, `res` y `next`. Si no llama a `next()`, la petición se queda colgada.

1. **express.json()** convierte el cuerpo crudo en un objeto JavaScript y lo deja en `req.body`.
2. **cors()** añade las cabeceras de intercambio entre orígenes. Hacen falta porque Vite (puerto 5173) y el API (puerto 3000) son orígenes distintos: sin esas cabeceras el navegador bloquearía `fetch`.
3. **loggerAcademico** es el middleware de auditoría. Anota `performance.now()` al entrar, escucha el evento `finish` de la respuesta y escribe en consola el método, la ruta, el estado HTTP y los milisegundos. Después cede el control con `next()`.
4. **Manejador de errores** va el último y tiene cuatro parámetros `(err, req, res, next)`. Express solo lo usa cuando alguien llama a `next(err)` o el controlador le pasa la excepción. Si el mensaje es `NOT_FOUND`, responde 404 `{ "error": "Tarea no encontrada." }`. Cualquier otro fallo se registra con `console.error(err)` y el cliente recibe 500 `{ "error": "Error interno del servidor." }`, sin el detalle interno.

## Variables de entorno

`server/.env` define `PORT=3000`. Ese archivo está en `.gitignore`. `server/.env.example` documenta la misma variable. `server/src/config/env.js` carga dotenv y, si `PORT` no existe, lanza "El puerto no está definido" antes de abrir el puerto.

Hay que arrancar el API desde la carpeta `server/`, porque dotenv lee `.env` en el directorio de trabajo.

## API

Base: `http://localhost:3000/api/v1/tasks`

Una tarea es `{ "id", "name", "completed" }`. El `id` lo genera el servidor.

| Método | Ruta | Éxito | Error |
| --- | --- | --- | --- |
| GET | `/api/v1/tasks` | 200 y el array | |
| POST | `/api/v1/tasks` | 201 y la tarea creada | 400 si `name` no es un texto con contenido |
| PATCH | `/api/v1/tasks/:id` | 200 y la tarea | 400 si faltan campos o el tipo no vale; 404 si el id no existe |
| PUT | `/api/v1/tasks/order` | 200 y la lista en el nuevo orden | 400 si `ids` no es exactamente el conjunto actual |
| DELETE | `/api/v1/tasks/:id` | 204 sin cuerpo | 404 si el id no existe |

POST crea y no es idempotente: repetirlo crea otra tarea. PUT sustituye el orden completo y es idempotente: enviarlo otra vez con los mismos ids deja el mismo estado. PATCH cambia solo `name`, solo `completed`, o los dos. DELETE no devuelve la tarea borrada.

Ejemplos con PowerShell, con el API en marcha:

```powershell
curl.exe http://localhost:3000/api/v1/tasks

curl.exe -X POST http://localhost:3000/api/v1/tasks -H "Content-Type: application/json" -d "{\"name\":\"Comprar pan\"}"

curl.exe -i -X POST http://localhost:3000/api/v1/tasks -H "Content-Type: application/json" -d "{}"

curl.exe -X PATCH http://localhost:3000/api/v1/tasks/ID -H "Content-Type: application/json" -d "{\"completed\":true}"

curl.exe -i -X DELETE http://localhost:3000/api/v1/tasks/no-existe
```

El POST sin nombre responde 400 `{ "error": "El nombre es obligatorio." }`. El DELETE de un id falso responde 404 `{ "error": "Tarea no encontrada." }`.

## Ejecución local

En una terminal, el frontend:

```powershell
npm install
npm run dev
```

La interfaz queda en http://localhost:5173.

En otra terminal, el API:

```powershell
cd server
npm install
npm run dev
```

`nodemon` reinicia el proceso al guardar un archivo del servidor. El cliente llama a `http://localhost:3000/api/v1/tasks` desde `src/api/client.js`.

Filtro, búsqueda y orden A-Z solo cambian la vista en el navegador. Crear, completar, renombrar, borrar y reordenar esperan la respuesta del API. Mientras la petición viaja se muestra un texto de estado y el botón Añadir queda desactivado. Si el servidor responde 400, 404 o 500, o si está apagado, aparece el mensaje en la página y la lista anterior no se modifica.

## Despliegue en Vercel

El frontend está publicado en [taskflow-nu-drab.vercel.app](https://taskflow-nu-drab.vercel.app/).

Vercel compila el cliente (`npm run build`, salida `dist`). 

> El API de este ejercicio no se despliega: escucha en el puerto 3000 de la máquina local y guarda los datos en memoria. La web publicada no puede usar ese proceso.

Para importar el proyecto en Vercel:

1. Seleccionar **Add New Project** e importar el repositorio de GitHub.
2. Usar **Vite** como framework, `npm run build` como comando de compilación y `dist` como directorio de salida.
3. Seleccionar **Deploy**.

La rama predeterminada de GitHub es `main`.

## Herramientas de API

En [docs/backend-api.md](docs/backend-api.md) se explica para qué sirven Axios, Postman, Sentry y Swagger. Este cliente usa `fetch`.

## Wireframe

![Wireframe escritorio](docs/wireframe_escritorio.png)
![Wireframe móvil](docs/wireframe_movil.png)

## Autor

Rosalía Caneiro Mera
