import fs from "node:fs";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const repoBase = "/a2z-dsa-sheet/";

function githubPagesFallback() {
  return {
    name: "github-pages-404",
    apply: "build",
    closeBundle() {
      const dist = path.resolve("dist");
      fs.copyFileSync(path.join(dist, "index.html"), path.join(dist, "404.html"));
    },
  };
}

export default defineConfig(({ command }) => ({
  base: command === "build" ? repoBase : "/",
  plugins: [react(), githubPagesFallback()],
}));
