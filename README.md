![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white) ![CSS](https://img.shields.io/badge/CSS-639?style=for-the-badge&logo=css&logoColor=fff) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black) ![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white) ![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

# TaskFlow

Aplicación web de gestión de tareas. El navegador muestra la interfaz y un servidor Node.js guarda las tareas en memoria y responde por HTTP.

---

## Demo

Puedes probar la aplicación desplegada aquí:
👉 **[taskflow-nu-drab.vercel.app](https://taskflow-nu-drab.vercel.app/)**

Las tareas de esa web no se conservan: viven en memoria y Vercel puede vaciar la lista entre llamadas.

---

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

---

## Tecnologías

| Frontend | Uso |
|----------|-----|
| HTML5 | Estructura semántica de la interfaz. |
| CSS3 | Estilos y diseño responsive. |
| JavaScript | Lógica e interactividad de la aplicación. |
| Tailwind CSS | Diseño mediante clases de utilidad. |
| Vite | Herramienta de desarrollo y compilación del frontend |

| Backend | Uso                                                |
| ------- | -------------------------------------------------- |
| Node.js | Entorno de ejecución de JavaScript en el servidor. |
| Express | Derarrollo de la API REST.                         |
| CORS    | Gestión de peticiones entre diferentes orígenes.   |
| dotenv  | Gestión de variables de entorno.                   |

| Auxiliares | Uso |
|------------|-----|
| Nodemon | Reinicio automático del servidor durante el desarrollo. |
| Git | Control de versiones del proyecto. |
| Vercel | Despliegue del frontend y la API. |

---

## Estructura del proyecto

El frontend y el API son dos proyectos. El de la raíz usa módulos ES y Vite. `server/` tiene su propio `package.json` y usa CommonJS (`require`) para no mezclarlo con `"type": "module"` del cliente.

```text
TaskFlow/
├── docs/                                 Documentación que no ejecuta la aplicación.
│   ├── ai/                               Apuntes del trabajo con asistentes.
│   └── backend-api.md                    Qué son Axios, Postman, Sentry y Swagger.
│
├── api/
│   └── index.js                          Punto de entrada de Vercel: exporta la app de Express sin abrir puerto.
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
│   │   ├── app.js                        Crea la aplicación Express y registra los middlewares.
│   │   └── index.js                      Arranque local: exige PORT y abre el puerto.
│   ├── .env                              Puerto local. Git no lo sube.
│   ├── .env.example                      Misma variable, sin valores secretos, para quien clone el repositorio.
│   ├── package-lock.json                 Versiones exactas instaladas en el servidor.
│   └── package.json                      Dependencias y el script npm run dev (nodemon).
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
├── vercel.json                           Reescribe /api/* hacia la función que exporta Express.
├── index.html                            Página única: formulario, lista, estadísticas y el script de arranque.
├── package.json                          Scripts de Vite y dependencias que instala Vercel (express y cors).
├── package-lock.json                     Versiones exactas instaladas en el cliente.
├── README.md                             Cómo está hecha la aplicación y cómo se arranca.
└── vite.config.js                        Vite, Tailwind y el proxy de /api hacia el puerto 3000.
```

Las peticiones cruzan tres capas, siempre en el mismo sentido:

1. **Rutas.** Solo escuchan la URL y el verbo. No deciden nada.
2. **Controladores.** Leen `req.body` y `req.params`, rechazan datos inválidos con HTTP 400 y eligen el código de respuesta.
3. **Servicio.** No conoce Express ni `req`/`res`. Crea, actualiza, borra y reordena el array `tasks`. Si el id no existe, lanza `Error('NOT_FOUND')`.

El array vive en el proceso de Node. Al parar o reiniciar el servidor, la lista se vacía. En Vercel cada invocación puede ser un proceso nuevo, así que la lista publicada tampoco se conserva entre llamadas.

## Middlewares

Express recorre una cadena de responsabilidad. Cada función recibe `req`, `res` y `next`. Si no llama a `next()`, la petición se queda colgada.

1. **express.json()** convierte el cuerpo crudo en un objeto JavaScript y lo deja en `req.body`.
2. **cors()** añade las cabeceras de intercambio entre orígenes. Siguen en la app para quien llame al API del puerto 3000 desde otro origen. El navegador de la interfaz, en local con el proxy de Vite y en Vercel, habla con el mismo origen y no depende de esas cabeceras.
3. **requestLogger** es el middleware de auditoría. Anota `performance.now()` al entrar, escucha el evento `finish` de la respuesta y escribe en consola el método, la ruta, el estado HTTP y los milisegundos. Después cede el control con `next()`.
4. **Manejador de errores** va el último y tiene cuatro parámetros `(err, req, res, next)`. Express solo lo usa cuando alguien llama a `next(err)` o el controlador le pasa la excepción. Si el mensaje es `NOT_FOUND`, responde 404 `{ "error": "Tarea no encontrada." }`. Si el cuerpo no es JSON (`entity.parse.failed`), responde 400 `{ "error": "El cuerpo de la petición no es JSON válido." }`. Cualquier otro fallo se registra con `console.error(err)` y el cliente recibe 500 `{ "error": "Error interno del servidor." }`, sin el detalle interno.

## Variables de entorno

`server/.env` define `PORT=3000`. Ese archivo está en `.gitignore`. `server/.env.example` documenta la misma variable. `server/src/config/env.js` carga dotenv y, si `PORT` no existe, lanza "El puerto no está definido" antes de abrir el puerto.

Hay que arrancar el API desde la carpeta `server/`, porque dotenv lee `.env` en el directorio de trabajo.

## API

Base: `http://localhost:3000/api/v1/tasks`

Una tarea es `{ "id", "name", "completed" }`. El `id` lo genera el servidor.

| Método | Ruta | Éxito | Error |
| --- | --- | --- | --- |
| GET | `/api/v1/tasks` | 200 y el array | |
| POST | `/api/v1/tasks` | 201 y la tarea creada | 400 si `name` no es un texto con contenido o el cuerpo no es JSON |
| PATCH | `/api/v1/tasks/:id` | 200 y la tarea | 400 si faltan campos o el tipo no vale; 404 si el id no existe |
| PUT | `/api/v1/tasks/order` | 200 y la lista en el nuevo orden | 400 si `ids` no es exactamente el conjunto actual |
| DELETE | `/api/v1/tasks/:id` | 204 sin cuerpo | 404 si el id no existe |

POST crea y no es idempotente: repetirlo crea otra tarea. PUT sustituye el orden completo y es idempotente: enviarlo otra vez con los mismos ids deja el mismo estado. PATCH cambia solo `name`, solo `completed`, o los dos. DELETE no devuelve la tarea borrada.

El POST sin nombre responde 400 `{ "error": "El nombre es obligatorio." }`. Un cuerpo que no es JSON responde 400 `{ "error": "El cuerpo de la petición no es JSON válido." }`. El DELETE de un id falso responde 404 `{ "error": "Tarea no encontrada." }`.

---

## Ejecución local

### Requisitos previos

Para ejecutar TaskFlow en local es necesario tener instalado:

- Node.js, con npm.
- Git, para clonar el repositorio.
- Un navegador web.

### 1. Clonar el repositorio

Abrir una terminal y ejecutar:

```
git clone https://github.com/rosalia-cm/taskflow
cd taskflow
```

### 2. Configurar las variables de entorno

Acceder a la carpeta `server/` y crear el archivo `.env` a partir de `.env.example`:

```
cd server
Copy-Item .env.example .env
```

### 3. Instalar las dependencias del backend

Desde la carpeta `server/`, ejecutar:

```
npm install
```

Este comando instala las dependencias necesarias para ejecutar la API Express.

### 4. Iniciar el backend

En la misma terminal, ejecutar:

```
npm run dev
```

La API estará disponible en el puerto 3000.

Comprobar que responde accediendo a: http://localhost:3000/api/v1/tasks
Si el servidor funciona correctamente, devolverá una respuesta JSON con las tareas disponibles.
El comando utiliza nodemon, que reinicia automáticamente el servidor cuando se modifican archivos.
Mantener esta terminal abierta.

### 5. Instalar las dependencias del frontend

Abrir una segunda terminal y situarse en la raíz del proyecto `taskflow/`, ejecutar:

```
npm install
```

Este comando instala Vite y el resto del frontend. También instala `express` y `cors`, que son las dependencias que usa Vercel para el API.

### 6. Iniciar el frontend

Desde la raíz del proyecto, ejecutar:

```
npm run dev
```

Vite iniciará el servidor de desarrollo.

Abrir la aplicación en: http://localhost:5173

Es necesario mantener abiertas ambas terminales, ya que el frontend y el backend se ejecutan como procesos independientes. El navegador llama a `/api/v1/tasks` y Vite reenvía `/api` a `http://localhost:3000`. Si el API no está arrancado, Vite responde `ECONNREFUSED`.

---

## Despliegue en Vercel

El proyecto está publicado en [taskflow-nu-drab.vercel.app](https://taskflow-nu-drab.vercel.app/). Vercel sirve el frontend y el API en el mismo sitio.

### Para importar el proyecto en Vercel:

1. Seleccionar **Add New Project** e importar el repositorio de GitHub.
2. Usar **Vite** como framework, `npm run build` como comando de compilación y `dist` como directorio de salida.
3. Seleccionar **Deploy**.

La rama predeterminada de GitHub es `main`.

---

## Herramientas de API

En [docs/backend-api.md](docs/backend-api.md) se explica para qué sirven Axios, Postman, Sentry y Swagger. Este cliente usa `fetch`.

---

*Desarrollado durante las prácticas en [Corner Estudios](https://www.corner-estudios.com) — Rosalía Caneiro Mera — 2026*
