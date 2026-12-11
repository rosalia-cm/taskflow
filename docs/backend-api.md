# Herramientas alrededor de un API

TaskFlow llama al servidor con `fetch`, que ya viene en el navegador. Estas cuatro herramientas resuelven problemas distintos que aparecen en cuanto un API sale del ejercicio y lo usan más personas.

## Axios

Axios es una librería de cliente HTTP para navegador y Node.js. Sustituye a `fetch` cuando el equipo quiere menos código repetido.

Se usa porque convierte el JSON sola, agrupa la URL base y las cabeceras, y distingue un fallo de red de una respuesta 4xx o 5xx. También permite interceptores: una función que corre en cada petición, por ejemplo para añadir un token, y otra en cada respuesta, por ejemplo para traducir un 401 en un cierre de sesión.

En este proyecto no hace falta. El enunciado admite `fetch` o Axios, y las cinco llamadas de `src/api/client.js` caben en funciones pequeñas. Axios se justificaría si el cliente creciera (autenticación, reintentos, varios servicios).

## Postman

Postman es una aplicación para probar APIs HTTP sin pasar por la interfaz. Cada petición (método, URL, cabeceras y cuerpo) se guarda en una colección y se puede repetir.

Se usa porque el formulario de TaskFlow no deja enviar un POST sin nombre ni borrar un id que no existe: la página lo impide antes. Postman sí. Así se comprueba el contrato del servidor: un POST `{}` debe devolver 400 y un DELETE de un id falso debe devolver 404, con el JSON `{ "error": "..." }`. Thunder Client, dentro del editor, sirve para el mismo trabajo.

Las pruebas de este ejercicio pueden hacerse también con `curl.exe`, como en el README. La colección de Postman aporta lo mismo y además deja guardado el historial de casos.

## Sentry

Sentry es un servicio de observabilidad. El proceso le envía las excepciones, el contexto de la petición y, si se configura, métricas de rendimiento. El equipo las ve agrupadas en un panel, con el stack trace y cuántas veces ha ocurrido cada fallo.

Se usa porque `console.error` solo existe en la terminal de quien arrancó el servidor. En producción nadie está mirando esa consola, y un 500 genérico es opaco a propósito: el cliente no debe recibir rutas internas ni valores de variables. Sentry se queda con ese detalle en un sitio privado. El middleware de errores de TaskFlow ya hace la mitad local de esa idea: registra el error completo y al cliente le devuelve "Error interno del servidor". Conectar Sentry sería el paso siguiente, no forma parte de este laboratorio.

## Swagger

Swagger es el conjunto de herramientas alrededor de OpenAPI, un formato para describir un API: rutas, verbos, cuerpos, códigos de respuesta y esquemas JSON. Swagger UI pinta esa descripción como una página en la que se puede lanzar la petición desde el navegador.

Se usa porque el contrato deja de vivir solo en un README o en la memoria de quien escribió las rutas. Quien consume el API ve qué campos son obligatorios y qué código esperar, y el servidor puede validar que la descripción y el código no se contradicen. En TaskFlow el contrato está escrito en el README (GET, POST, PATCH, PUT y DELETE). Un documento OpenAPI sería el equivalente formal, útil cuando el API lo llama otro equipo o se generan clientes. Este ejercicio no lo genera: la validación se hace con `if` en el controlador, no con un esquema.
