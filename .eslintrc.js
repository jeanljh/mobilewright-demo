module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: [
    'android/',
    'ios/',
    'blob-report/',
    'mobilewright-report/',
    'playwright-report/',
    'test-results/',
  ],
  overrides: [
    {
      files: ['**/*.ts', '**/*.tsx'],
      rules: {
        // Lets `const { step, ...data } = draft` drop a field.
        '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true, argsIgnorePattern: '^_' }],
      },
    },
    {
      // Fixtures call `use()`, which is not React's `use`.
      files: ['e2e/**/*.ts'],
      rules: { 'react-hooks/rules-of-hooks': 'off' },
    },
  ],
};
