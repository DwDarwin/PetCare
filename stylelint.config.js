export default {
  extends: ['stylelint-config-standard'],
  rules: {
    'selector-class-pattern': null,
    'custom-property-pattern': null,
    'no-descending-specificity': null,
    'import-notation': 'string',
    'font-family-no-missing-generic-family-keyword': true,
    'declaration-block-no-duplicate-properties': true,
    'shorthand-property-no-redundant-values': true,
  },
  overrides: [
    {
      files: ['css/pages/*.css'],
      rules: {
        'color-no-hex': true,
        'declaration-property-value-disallowed-list': {
          'font-family': ['/^(?!var\\()/'],
          'color': ['/^#/'],
          'background-color': ['/^#/'],
          'border-color': ['/^#/'],
        },
      },
    },
  ],
};
