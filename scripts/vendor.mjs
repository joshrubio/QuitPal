// Empaqueta solo las clases de three.js que usa el personaje (www/js/character.js) en www/vendor/three-lite.js.
// Ejecutar con: node scripts/vendor.mjs  (solo hace falta al actualizar three).
import { build } from 'esbuild';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';

const names = ['WebGLRenderer', 'Scene', 'PerspectiveCamera', 'HemisphereLight', 'DirectionalLight', 'Group', 'Mesh',
  'MeshStandardMaterial', 'MeshBasicMaterial', 'CylinderGeometry', 'BoxGeometry', 'IcosahedronGeometry', 'ConeGeometry',
  'SphereGeometry', 'TorusGeometry', 'TetrahedronGeometry', 'OctahedronGeometry', 'ShapeGeometry', 'Shape', 'Euler',
  'Vector3', 'Color', 'CanvasTexture', 'SRGBColorSpace', 'Sprite', 'SpriteMaterial', 'DoubleSide',
  'MeshLambertMaterial', 'CapsuleGeometry', 'LatheGeometry', 'CircleGeometry', 'PlaneGeometry', 'RingGeometry',
  'BufferAttribute', 'Float32BufferAttribute', 'Vector2'];

mkdirSync('www/vendor', { recursive: true });
writeFileSync('scripts/.vendor-entry.js', `export { ${names.join(', ')} } from 'three';\n`);
await build({ entryPoints: ['scripts/.vendor-entry.js'], bundle: true, minify: true, format: 'esm', outfile: 'www/vendor/three-lite.js', legalComments: 'none', banner: { js: '/* three.js (MIT) — https://threejs.org — recortado con scripts/vendor.mjs */' } });
copyFileSync('node_modules/three/LICENSE', 'www/vendor/three.LICENSE');
console.log('ok');
