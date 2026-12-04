// Import TypeScript ESLint parser so ESLint can read .ts files
import tsParser from '@typescript-eslint/parser';
// Import TypeScript ESLint plugin for TypeScript-specific rules
import tsPlugin from '@typescript-eslint/eslint-plugin';

// Export ESLint flat config array (used by ESLint v9+)
export default [
  {
    // Ignore generated folders so linting stays fast
    ignores: ['node_modules/**', 'playwright-report/**', 'test-results/**', '.auth/**'],
  },
  {
    // Apply these rules to all TypeScript files
    files: ['**/*.ts'],
    // Configure the parser and globals
    languageOptions: {
      // Use TypeScript parser
      parser: tsParser,
      // Set modern ECMAScript and ES module options
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },
    // Register the TypeScript plugin
    plugins: {
      '@typescript-eslint': tsPlugin,
    },
    // Beginner-friendly, clean code rules
    rules: {
      // Disallow 'any' type to keep TypeScript strict
      '@typescript-eslint/no-explicit-any': 'error',
      // Warn if a variable is declared but never used
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      // Prefer const when a variable is never reassigned
      'prefer-const': 'error',
    },
  },
];
