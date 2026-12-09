import { defineConfig } from "vite";

export default defineConfig({
    base: process.env.VITE_BASE_PATH || "/box-shooter/",
    build: {
        outDir: "dist"
    }
});