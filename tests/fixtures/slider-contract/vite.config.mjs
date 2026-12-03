import { fileURLToPath } from 'node:url';
const config = { root: fileURLToPath(new URL('.', import.meta.url)), build: { emptyOutDir: true } };

export default config;
