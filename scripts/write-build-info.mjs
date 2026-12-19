// Escribe www/build.json con el número de build, el repo y el commit (lo usa la comprobación de actualizaciones de la app).
import { writeFileSync } from 'node:fs';

const info = {
  build: Number(process.env.GITHUB_RUN_NUMBER || 0),
  repo: process.env.GITHUB_REPOSITORY || '',
  sha: process.env.GITHUB_SHA || '',
  date: new Date().toISOString(),
};
writeFileSync(new URL('../www/build.json', import.meta.url), JSON.stringify(info));
console.log('build.json', info);
