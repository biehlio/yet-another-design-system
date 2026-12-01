import { defineConfig, globalIgnores } from 'eslint/config';
import next from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';
import storybook from 'eslint-plugin-storybook';

export default defineConfig([
  globalIgnores(['storybook-static/**', 'cms/**']),
  ...next,
  ...typescript,
  ...storybook.configs['flat/recommended'],
]);
