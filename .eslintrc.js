module.exports = {
  root: true,

  parserOptions: {
    ecmaVersion: 2021,
    sourceType: 'module'
  },

  env: {
    browser: true,
    es2021: true,
    node: true
  },

  extends: [
    'eslint:recommended'
  ],

  globals: {
    ga: 'readonly',
    cordova: 'readonly',
    __statics: 'readonly',
    __QUASAR_SSR__: 'readonly',
    __QUASAR_SSR_SERVER__: 'readonly',
    __QUASAR_SSR_CLIENT__: 'readonly',
    __QUASAR_SSR_PWA__: 'readonly',
    process: 'readonly',
    Capacitor: 'readonly',
    chrome: 'readonly'
  },

  rules: {
    'prefer-promise-reject-errors': 'off',
    quotes: ['warn', 'single', { avoidEscape: true }],
    'no-unused-vars': 'off',
    'no-undef': 'off'
  }
}