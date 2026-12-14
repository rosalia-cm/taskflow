const { port } = require("./config/env");
const app = require("./app");

app.listen(port, () => {
  console.log(`API de TaskFlow escuchando en http://localhost:${port}`);
});
