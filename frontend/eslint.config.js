import tseslint from 'typescript-eslint';
import prettierPlugin from 'eslint-plugin-prettier/recommended';
//import ts from "@eslint/ts"

export default tseslint.config(
 { ignores: ['node_modules', 'dist', 'build', '.react-router'] },
 ...tseslint.configs.recommended,
 prettierPlugin
);
