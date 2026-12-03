import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Este plugin procesa Tailwind CSS durante el build de Vite.
  plugins: [tailwindcss()],
});
