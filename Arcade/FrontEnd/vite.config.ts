/**
 * Breadcrumbs: Arcade > FrontEnd > vite.config
 * Purpose: Configure the standalone Arcade frontend build without coupling it to the main RRLMS app config.
 * Public contract: Exports the Vite configuration used by Arcade frontend commands.
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 4174,
  },
});