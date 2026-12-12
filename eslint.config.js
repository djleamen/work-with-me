import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['**/node_modules/**'] },
  js.configs.recommended,
  {
    // Browser scripts loaded by src/index.html as classic <script> tags,
    // sharing globals through window (see the order in index.html).
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: globals.browser,
    },
  },
  {
    // app.js loads last and uses the classes the other two scripts put on window.
    files: ['src/app.js'],
    languageOptions: {
      globals: {
        AIService: 'readonly',
        WSClient: 'readonly',
      },
    },
  },
  {
    files: ['server/**/*.js', 'eslint.config.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
  },
];
