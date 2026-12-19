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
  // Meses 2–3
  co2_4_16: ['2_Corintios', '2 Corintios', 4, 16, 16],
  fil3_13: ['Filipenses', 'Filipenses', 3, 13, 14],
  co2_5_17: ['2_Corintios', '2 Corintios', 5, 17, 17],
  ef4_22: ['Efesios', 'Efesios', 4, 22, 24],
  sal1_3: ['Salmos', 'Salmo', 1, 1, 3],
  jn15_5: ['Juan', 'Juan', 15, 4, 5],
  co1_15_58: ['1_Corintios', '1 Corintios', 15, 58, 58],
  p1_5_7: ['1_Pedro', '1 Pedro', 5, 7, 8],
  is26_3: ['Isaías', 'Isaías', 26, 3, 3],
  mt6_34: ['Mateo', 'Mateo', 6, 34, 34],
  pr16_32: ['Proverbios', 'Proverbios', 16, 32, 32],
  pr27_17: ['Proverbios', 'Proverbios', 27, 17, 17],
  ga6_2: ['Gálatas', 'Gálatas', 6, 2, 2],
  heb10_24: ['Hebreos', 'Hebreos', 10, 24, 25],
  sal126_3: ['Salmos', 'Salmo', 126, 3, 3],
  mt7_24: ['Mateo', 'Mateo', 7, 24, 25],
  co1_16_13: ['1_Corintios', '1 Corintios', 16, 13, 14],
  stg1_12: ['Santiago', 'Santiago', 1, 12, 12],
  lc15_20: ['Lucas', 'Lucas', 15, 20, 20],
  ts1_5_16: ['1_Tesalonicenses', '1 Tesalonicenses', 5, 16, 18],
  col3_15: ['Colosenses', 'Colosenses', 3, 15, 15],
  sal40_2: ['Salmos', 'Salmo', 40, 2, 3],
  ro15_13: ['Romanos', 'Romanos', 15, 13, 13],
  jn1_4_4: ['1_Juan', '1 Juan', 4, 4, 4],
  // Fichas del modo recaída
  sal145_14: ['Salmos', 'Salmo', 145, 14, 14],
  is55_2: ['Isaías', 'Isaías', 55, 2, 3],
  lc14_28: ['Lucas', 'Lucas', 14, 28, 28],
  co1_6_12: ['1_Corintios', '1 Corintios', 6, 12, 12],
  hag1_6: ['Hageo', 'Hageo', 1, 5, 6],
  sal37_23: ['Salmos', 'Salmo', 37, 23, 24],
  // Reflexiones de fe adicionales
  mi7_8: ['Miqueas', 'Miqueas', 7, 8, 8],
  jon3_1: ['Jonás', 'Jonás', 3, 1, 2],
  jn21_15: ['Juan', 'Juan', 21, 15, 17],
  lc22_32: ['Lucas', 'Lucas', 22, 31, 32],
  heb4_16: ['Hebreos', 'Hebreos', 4, 15, 16],
  sal34_18: ['Salmos', 'Salmo', 34, 18, 18],
  sal30_5: ['Salmos', 'Salmo', 30, 5, 5],
  is43_18: ['Isaías', 'Isaías', 43, 18, 19],
  sal147_3: ['Salmos', 'Salmo', 147, 3, 3],
  pe1_2_9: ['1_Pedro', '1 Pedro', 2, 9, 9],
  ef2_10: ['Efesios', 'Efesios', 2, 10, 10],
  jn1_3_1: ['1_Juan', '1 Juan', 3, 1, 1],
  ro8_37: ['Romanos', 'Romanos', 8, 37, 37],
  rey1_19_5: ['1_Reyes', '1 Reyes', 19, 5, 8],
  sal23_1: ['Salmos', 'Salmo', 23, 1, 3],
  jn14_27: ['Juan', 'Juan', 14, 27, 27],
  sal62_1: ['Salmos', 'Salmo', 62, 1, 2],
  jl2_25: ['Joel', 'Joel', 2, 25, 26],
  sal90_12: ['Salmos', 'Salmo', 90, 12, 12],
  ec3_1: ['Eclesiastés', 'Eclesiastés', 3, 1, 1],
  fil4_8: ['Filipenses', 'Filipenses', 4, 8, 8],
  pr4_23: ['Proverbios', 'Proverbios', 4, 23, 23],
  sal139_23: ['Salmos', 'Salmo', 139, 23, 24],
  mr9_24: ['Marcos', 'Marcos', 9, 23, 24],
  sal42_5: ['Salmos', 'Salmo', 42, 5, 5],
  col4_14: ['Colosenses', 'Colosenses', 4, 14, 14],
  ga5_16: ['Gálatas', 'Gálatas', 5, 16, 16],
  ex14_14: ['Éxodo', 'Éxodo', 14, 13, 14],
  dt31_6: ['Deuteronomio', 'Deuteronomio', 31, 6, 6],
  jue6_12: ['Jueces', 'Jueces', 6, 12, 12],
  neh4_6: ['Nehemías', 'Nehemías', 4, 6, 6],
  mr10_51: ['Marcos', 'Marcos', 10, 51, 52],
  ro12_2: ['Romanos', 'Romanos', 12, 2, 2],
  sal121_1: ['Salmos', 'Salmo', 121, 1, 2],
  sal23_4: ['Salmos', 'Salmo', 23, 4, 4],
  co1_6_19: ['1_Corintios', '1 Corintios', 6, 19, 20],
  // Segunda tanda
  lc16_10: ['Lucas', 'Lucas', 16, 10, 10],
  ef5_16: ['Efesios', 'Efesios', 5, 15, 16],
  mr2_27: ['Marcos', 'Marcos', 2, 27, 27],
  mt4_4: ['Mateo', 'Mateo', 4, 4, 4],
  sal4_8: ['Salmos', 'Salmo', 4, 8, 8],
  ro5_3: ['Romanos', 'Romanos', 5, 3, 5],
  co2_1_3: ['2_Corintios', '2 Corintios', 1, 3, 4],
  p1_5_6: ['1_Pedro', '1 Pedro', 5, 6, 6],
  stg5_16: ['Santiago', 'Santiago', 5, 16, 16],
  ga6_1: ['Gálatas', 'Gálatas', 6, 1, 1],
  pr28_13: ['Proverbios', 'Proverbios', 28, 13, 13],
  jn16_33: ['Juan', 'Juan', 16, 33, 33],
  is30_15: ['Isaías', 'Isaías', 30, 15, 15],
  sal16_11: ['Salmos', 'Salmo', 16, 11, 11],
  sal37_7: ['Salmos', 'Salmo', 37, 7, 7],
  zac4_6: ['Zacarías', 'Zacarías', 4, 6, 6],
  sal119_10: ['Salmos', 'Salmo', 119, 10, 11],
  lc15_17: ['Lucas', 'Lucas', 15, 17, 20],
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
    let l = lines.find(x => x.startsWith(`{{vers|${ch}|${v}}}`));
    if (!l) { // algunas páginas de Wikisource traen mal el capítulo: se acepta si el versículo es único en la página
      const c = lines.filter(x => x.startsWith('{{vers|') && x.split('|')[2]?.startsWith(`${v}}}`));
      if (c.length === 1) l = c[0];
    }
    if (!l) throw new Error(`${key}: no se encontró ${name} ${ch}:${v}`);
    verses.push(clean(l));
  }
  out[key] = { ref: `${name} ${ch}:${v1}${v2 > v1 ? '-' + v2 : ''}`, text: verses.join(' ') };
}

writeFileSync(new URL('../www/js/verses.js', import.meta.url),
  `// Generado por scripts/build-verses.mjs — Reina-Valera 1909 (dominio público), fuente: es.wikisource.org\nexport const VERSES = ${JSON.stringify(out, null, 2)};\n`);
console.log(Object.keys(out).length, 'pasajes');
