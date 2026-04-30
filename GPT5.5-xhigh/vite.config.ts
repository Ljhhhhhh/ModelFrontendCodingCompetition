/// <reference types="vitest" />
import { defineConfig, type UserConfig } from "vite";
import react from "@vitejs/plugin-react";

type VitestUserConfig = UserConfig & {
  test: {
    environment: "jsdom";
    globals: boolean;
    css: boolean;
    setupFiles: string[];
  };
};

const config: VitestUserConfig = {
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    css: true,
    setupFiles: []
  }
};

export default defineConfig(config);
