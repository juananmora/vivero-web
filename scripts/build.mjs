// Copies the site to dist/ and writes the settings of the release it is.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';

mkdirSync('dist', { recursive: true });
cpSync('public', 'dist', { recursive: true });
for (const file of ['app.js', 'catalog.js']) cpSync(`src/${file}`, `dist/${file}`);
const config = {
  apiUrl: '',
  version: process.env.APP_VERSION ?? 'local',
  environment: process.env.APP_ENV ?? 'local',
};
writeFileSync('dist/config.js', `window.VIVERO_CONFIG = ${JSON.stringify(config)};\n`);
console.log(`Built vivero-web ${config.version} (${config.environment})`);
