import tseslint from 'typescript-eslint';
import prettierPlugin from 'eslint-plugin-prettier/recommended';

// eslint.config.js
import { defineConfig } from 'eslint/config';

export default defineConfig(
 {
  files: ['app/**/*.ts', 'app/**/*.tsx'], // not enough to ignore files not in app folder?
  rules: {
   semi: 'error',
  },
  ignores: ['node_modules', 'dist', 'build', '.react-router'],
 },
 ...tseslint.configs.recommended,
 prettierPlugin
);
