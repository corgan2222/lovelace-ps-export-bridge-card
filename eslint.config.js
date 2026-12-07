import js from "@eslint/js";
import globals from "globals";

export default [
  js.configs.recommended,
  {
    files: ["ps-export-bridge-card.js"],
    languageOptions: { ecmaVersion: "latest", sourceType: "script", globals: globals.browser },
  },
  {
    files: ["tests/**", "tools/**"],
    languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: globals.node },
  },
  // examples and docs hold no scripts; node_modules is skipped by default.
  { ignores: ["docs/**", "examples/**"] },
];
