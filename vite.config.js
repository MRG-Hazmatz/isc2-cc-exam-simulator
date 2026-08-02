import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// `base` must match the GitHub repo name so built assets resolve under
// https://<user>.github.io/<repo>/ . Change this if you rename the repo.
// Only applied for `build` — local dev is served from "/" for convenience.
export default defineConfig(({ command }) => ({
  base: command === "build" ? "/isc2-cc-exam-simulator/" : "/",
  plugins: [react()],
}));
