import js from '@eslint/js';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import unusedImports from 'eslint-plugin-unused-imports';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/**', 'coverage/**', 'node_modules/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettierRecommended,
  {
    files: ['**/*.ts'],
    languageOptions: {
      globals: { ...globals.node, ...globals.browser, ...globals.jest },
      parserOptions: { project: './tsconfig.eslint.json' },
    },
    plugins: {
      'simple-import-sort': simpleImportSort,
      'unused-imports': unusedImports,
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-require-imports': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'func-style': 'warn',
      'no-empty': 'off',
      'no-undef': 'off',
      'no-unreachable': 'warn',
      'prettier/prettier': 'warn',
      'simple-import-sort/exports': 'warn',
      'simple-import-sort/imports': ['warn', { groups: [['^\\u0000', '^@?\\w', '^[^.]', '^\\.']] }],
      'unused-imports/no-unused-imports': 'warn',
    },
  }
);
