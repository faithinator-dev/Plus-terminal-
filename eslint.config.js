import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'Mobile/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
