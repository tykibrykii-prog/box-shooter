import { defineConfig } from "vite";

export default defineConfig({
    base: "./",
    publicDir: false,
    build: {
        outDir: "public",
        emptyOutDir: false,
        cssCodeSplit: false,
        lib: {
            entry: "src/main.js",
            name: "BoxShooter",
            formats: ["iife"],
            fileName: () => "box-shooter.js",
            cssFileName: "box-shooter"
        }
    }
});