module.exports = {
  root: true,
  // ESLint ignores dot-directories (e.g. .github) by default; un-ignoring a leaf
  // glob isn't enough (gitignore-style negation needs the containing dir
  // un-ignored too, or the walk never descends into it) — un-ignore the whole
  // .github tree since it holds real TS source (composite action scripts), not
  // just config.
  ignorePatterns: ['!.github', '!.github/**'],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: { jsx: true }
  },
  plugins: ['react-hooks'],
  extends: ['plugin:@typescript-eslint/recommended', 'plugin:react-hooks/recommended'],
  rules: {
    '@typescript-eslint/no-unused-vars': [
      'error',
      {
        varsIgnorePattern: '^_',
        argsIgnorePattern: '^_'
      }
    ]
  },
  overrides: [
    {
      files: ['*.test.ts', '*.test.tsx'],
      rules: {
        '@typescript-eslint/no-explicit-any': 'off'
      }
    }
  ]
};
