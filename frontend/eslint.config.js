// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const prettier = require('eslint-config-prettier');

module.exports = defineConfig([
  {
    ignores: ['coverage/**'],
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
      prettier,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'app',
          style: 'kebab-case',
        },
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility, prettier],
    rules: {},
  },
  {
    // Angular 22's migration preserves eager change detection on these existing components.
    files: [
      'src/app/app.ts',
      'src/app/core/auth/ui/change-password-dialog/change-password-dialog.ts',
      'src/app/core/auth/ui/login-dialog/login-dialog.ts',
      'src/app/core/layout/footer/footer.ts',
      'src/app/core/layout/header/header.ts',
      'src/app/memo-quiz/pages/cards/cards.ts',
      'src/app/memo-quiz/pages/memo-quiz-home/memo-quiz-home.ts',
      'src/app/memo-quiz/pages/memo-quiz-quiz-admin/memo-quiz-quiz-admin.ts',
      'src/app/memo-quiz/pages/session/memo-quiz-session.ts',
      'src/app/memo-quiz/shared/ui/card-dialog/memo-quiz-card-dialog.ts',
      'src/app/memo-quiz/shared/ui/json-import-dialog/memo-quiz-json-import-dialog.ts',
      'src/app/private/layout/private-header/private-header.ts',
      'src/app/private/layout/private-layout/private-layout.ts',
      'src/app/private/pages/login/login-page.ts',
    ],
    rules: {
      '@angular-eslint/prefer-on-push-component-change-detection': 'off',
    },
  },
  {
    files: ['src/app/api/**/*.ts'],
    rules: {
      '@typescript-eslint/ban-ts-comment': 'off',
      '@typescript-eslint/ban-tslint-comment': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      // nouveaux (OpenAPI generator style)
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/consistent-type-assertions': 'off',
      '@typescript-eslint/no-inferrable-types': 'off',
      'prefer-const': 'off',
      // Angular style rule hitting generated services
      '@angular-eslint/prefer-inject': 'off',
      // regex / escapes in generated code
      'no-useless-escape': 'off',
      'no-control-regex': 'off',
      // "A record is preferred over an index signature"
      '@typescript-eslint/consistent-indexed-object-style': 'off',
      '@typescript-eslint/consistent-generic-constructors': 'off',
      '@typescript-eslint/no-namespace': 'off',
    },
  },
]);
