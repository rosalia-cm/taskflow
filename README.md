# TaskFlow
Aplicación web de gestión de tareas desarrollada con HTML, JavaScript, Tailwind CSS y Vite.

## Funcionalidades
- Crear tareas.
- Completar tareas.
- Eliminar tareas.
- Filtrar tareas.
- Persistencia con LocalStorage.
- Mostrar estadísticas básicas.
- Controles operables con teclado y estados accesibles con ARIA.
- Diseño responsive.
- Transiciones suaves al interactuar con los botones.
- Ordenación de tareas en el filtro Todas, arrastrando o usando los botones Subir y Bajar.

## Tecnologías
- HTML5
- CSS3
- JavaScript
- Tailwind CSS
- Vite
- Git
- Vercel

## Ejecución local
1. Instalar dependencias con `npm install`.
2. Iniciar el servidor local con `npm run dev`. La aplicación estará disponible en la URL que indique Vite, normalmente: http://localhost:5173

## Despliegue en Vercel
La aplicación está publicada en [taskflow-nu-drab.vercel.app](https://taskflow-nu-drab.vercel.app/).

La integración de GitHub con Vercel está activa y genera despliegues de vista previa para los cambios enviados al repositorio [rosalia-cm/taskflow](https://github.com/rosalia-cm/taskflow).

Para importar el proyecto en Vercel:
1. Seleccionar **Add New Project** e importar el repositorio de GitHub.
2. Usar **Vite** como framework, `npm run build` como comando de compilación y `dist` como directorio de salida.
3. Seleccionar **Deploy**. Después, Vercel desplegará automáticamente los cambios enviados a la rama configurada para producción.

La rama predeterminada de GitHub es `main`.
No se necesitan variables de entorno. Las tareas se guardan en el LocalStorage de cada navegador y no se sincronizan entre dispositivos.

## Wireframe
![Wireframe escritorio](docs/wireframe_escritorio.png)
![Wireframe móvil](docs/wireframe_movil.png)

## Autor
Rosalía Caneiro Mera
  
