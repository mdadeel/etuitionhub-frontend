import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': [
        'error',
        {
          varsIgnorePattern: '^[A-Z_]',
          argsIgnorePattern: '^[A-Z_]',
          caughtErrorsIgnorePattern: '^[A-Z_]',
        },
      ],
      'no-console': ['warn', { allow: ['warn', 'error', 'debug'] }],
      'no-restricted-imports': ['error', {
        patterns: [{ group: ['**/mockData', '**/mockData.js'], message: 'Mock data must not ship in production code. Use real API data and loading/empty states.' }],
      }],
      // Design-system ratchet (warn now, error once the codebase is clean). Radii are capped in tailwind.config.js.
      'no-restricted-syntax': ['warn',
        { selector: "Literal[value=/(\\bbackdrop-blur|\\b(from|via|to)-(primary|accent))/]", message: 'Design system: no blur or decorative brand gradients. Fades to background/card are fine.' },
        { selector: "TemplateElement[value.raw=/(\\bbackdrop-blur|\\b(from|via|to)-(primary|accent))/]", message: 'Design system: no blur or decorative brand gradients. Fades to background/card are fine.' },
        { selector: "Literal[value=/\\b(bg|text|border|ring|from|via|to)-(red|blue|green|yellow|orange|purple|pink|indigo|emerald|amber|rose|sky|slate|gray|zinc|neutral|teal|cyan|lime|violet|fuchsia|stone)-\\d{2,3}\\b/]", message: 'Design system: use semantic tokens (bg-background, text-foreground, bg-primary, ...) not raw palette colors.' },
      ],
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
    },
  },

  {
    files: ['**/__tests__/**', '**/*.test.{js,jsx}', 'e2e/**'],
    rules: { 'no-console': 'off', 'no-restricted-syntax': 'off' },
  },
])
