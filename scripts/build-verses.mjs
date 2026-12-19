// Descarga el texto de los pasajes (Reina-Valera 1909, dominio público) desde es.wikisource.org
// y genera www/js/verses.js. Uso: node scripts/build-verses.mjs
import { writeFileSync } from 'node:fs';

// clave -> [libro (página Wikisource), nombre legible, capítulo, versículo inicial, versículo final]
const P = {
  jos1_9: ['Josué', 'Josué', 1, 9, 9],
  sal46_1: ['Salmos', 'Salmo', 46, 1, 2],
  sal37_5: ['Salmos', 'Salmo', 37, 4, 5],
  sal51_10: ['Salmos', 'Salmo', 51, 10, 12],
  sal103_12: ['Salmos', 'Salmo', 103, 12, 14],
  sal139_14: ['Salmos', 'Salmo', 139, 14, 14],
  pr3_5: ['Proverbios', 'Proverbios', 3, 5, 6],
  pr24_16: ['Proverbios', 'Proverbios', 24, 16, 16],
  ec4_9: ['Eclesiastés', 'Eclesiastés', 4, 9, 10],
  is40_31: ['Isaías', 'Isaías', 40, 31, 31],
  is41_10: ['Isaías', 'Isaías', 41, 10, 10],
  lm3_22: ['Lamentaciones', 'Lamentaciones', 3, 22, 23],
  mt5_16: ['Mateo', 'Mateo', 5, 16, 16],
  mt6_6: ['Mateo', 'Mateo', 6, 6, 6],
  mt11_28: ['Mateo', 'Mateo', 11, 28, 30],
  mt26_41: ['Mateo', 'Mateo', 26, 41, 41],
  jn8_36: ['Juan', 'Juan', 8, 36, 36],
  ro6_14: ['Romanos', 'Romanos', 6, 12, 14],
  ro8_1: ['Romanos', 'Romanos', 8, 1, 1],
  ro12_1: ['Romanos', 'Romanos', 12, 1, 2],
  co1_6_19: ['1_Corintios', '1 Corintios', 6, 19, 20],
  co1_9_27: ['1_Corintios', '1 Corintios', 9, 27, 27],
  co1_10_13: ['1_Corintios', '1 Corintios', 10, 13, 13],
  co2_12_9: ['2_Corintios', '2 Corintios', 12, 9, 9],
  ga5_1: ['Gálatas', 'Gálatas', 5, 1, 1],
  ga5_22: ['Gálatas', 'Gálatas', 5, 22, 23],
  ga6_9: ['Gálatas', 'Gálatas', 6, 9, 9],
  ef6_10: ['Efesios', 'Efesios', 6, 10, 11],
  fil1_6: ['Filipenses', 'Filipenses', 1, 6, 6],
  fil4_6: ['Filipenses', 'Filipenses', 4, 6, 7],
  fil4_13: ['Filipenses', 'Filipenses', 4, 13, 13],
  ti2_1_7: ['2_Timoteo', '2 Timoteo', 1, 7, 7],
  heb12_1: ['Hebreos', 'Hebreos', 12, 1, 2],
  stg4_7: ['Santiago', 'Santiago', 4, 7, 8],
  jn1_1_9: ['1_Juan', '1 Juan', 1, 9, 9],
};

const clean = t => t
  .replace(/\{\{vers\|\d+\|\d+\}\}\s*/g, '')
  .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
  .replace(/<[^>]+>/g, '')
  .replace(/'''?/g, '')
  .replace(/\s+/g, ' ')
  .trim();

const out = {};
const cache = {};
for (const [key, [book, name, ch, v1, v2]] of Object.entries(P)) {
  const url = `https://es.wikisource.org/w/index.php?title=${encodeURIComponent(`Biblia Reina-Valera 1909/${book}/${ch}`)}&action=raw`;
  if (!cache[url]) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${key}: HTTP ${r.status} ${url}`);
    cache[url] = await r.text();
  }
  const lines = cache[url].split('\n');
  const verses = [];
  for (let v = v1; v <= v2; v++) {
    const l = lines.find(x => x.startsWith(`{{vers|${ch}|${v}}}`));
    if (!l) throw new Error(`${key}: no se encontró ${name} ${ch}:${v}`);
    verses.push(clean(l));
  }
  out[key] = { ref: `${name} ${ch}:${v1}${v2 > v1 ? '-' + v2 : ''}`, text: verses.join(' ') };
}

writeFileSync(new URL('../www/js/verses.js', import.meta.url),
  `// Generado por scripts/build-verses.mjs — Reina-Valera 1909 (dominio público), fuente: es.wikisource.org\nexport const VERSES = ${JSON.stringify(out, null, 2)};\n`);
console.log(Object.keys(out).length, 'pasajes');
