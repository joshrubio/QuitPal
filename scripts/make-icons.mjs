// Genera los PNG fuente (assets/) a partir de SVG y luego: npx capacitor-assets generate --android
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

const leaf = `
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3dd6a4"/><stop offset="1" stop-color="#5ec8ff"/></linearGradient>
  </defs>
  <path d="M512 214 C 722 270 790 470 740 650 C 700 790 580 840 512 860 C 444 840 324 790 284 650 C 234 470 302 270 512 214 Z" fill="url(#g)"/>
  <path d="M512 262 L512 850" stroke="#0b1220" stroke-width="22" stroke-linecap="round" opacity=".45"/>
  <path d="M512 440 L630 360 M512 540 L650 450 M512 640 L630 560 M512 440 L394 360 M512 540 L374 450 M512 640 L394 560" stroke="#0b1220" stroke-width="16" stroke-linecap="round" opacity=".35"/>
  <path d="M170 560 C 250 520 300 600 380 560 M 130 650 C 230 610 270 690 360 650" stroke="#eaf6ff" stroke-width="22" stroke-linecap="round" fill="none" opacity=".85"/>`;

const bg = `<defs><radialGradient id="b" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#1c3a5c"/><stop offset="1" stop-color="#0b1220"/></radialGradient></defs><rect width="1024" height="1024" fill="url(#b)"/>`;
const svg = inner => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${inner}</svg>`);

const out = async (name, s, size = 1024) => sharp(s).resize(size, size).png().toFile(`assets/${name}`);
await out('icon-only.png', svg(bg + leaf));
// primer plano del icono adaptable: contenido dentro de la zona segura (~66 %)
await out('icon-foreground.png', svg(`<g transform="translate(512 512) scale(.72) translate(-512 -512)">${leaf}</g>`));
await out('icon-background.png', svg(bg));
// splash: fondo liso con el logo centrado
const splash = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2732 2732" width="2732" height="2732"><rect width="2732" height="2732" fill="#0b1220"/><g transform="translate(1366 1366) scale(.9) translate(-512 -512)">${leaf}</g></svg>`);
await sharp(splash).png().toFile('assets/splash.png');
await sharp(splash).png().toFile('assets/splash-dark.png');
console.log('iconos ok');
