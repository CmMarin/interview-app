module.exports = {
  extends: [
    'stylelint-config-standard-scss',
    'stylelint-config-prettier-scss'
  ],
  ignoreFiles: ['dist/**/*', 'node_modules/**/*'],
  rules: {
    'selector-class-pattern': null,
    'font-family-no-missing-generic-family-keyword': null,
    'color-function-notation': null,
    'color-function-alias-notation': null,
    'alpha-value-notation': null
  }
};
