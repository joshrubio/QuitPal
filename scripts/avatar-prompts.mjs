// Genera los prompts de ChatGPT para las etapas semanales del avatar (pixel art).
// Uso: node scripts/avatar-prompts.mjs 2 3 4   -> prompt de la lámina con las semanas 2, 3 y 4
// Semanas ya hechas con la escala corporal definitiva: 0 (día 0), 13 (día 90) y 52 (día 365).

export const BODY = [
  [0, 2, 'sobrepeso marcado, barriga redonda, mejillas llenas y doble mentón suave, piel apagada con rojeces y granitos, ojeras'],
  [3, 6, 'sobrepeso marcado pero con algo menos de barriga, piel apagada con pocas rojeces, ojeras suaves'],
  [7, 12, 'sobrepeso moderado, barriga bastante menor, cara más definida, piel más limpia y con algo de color'],
  [13, 20, 'sobrepeso leve-moderado, cara definida, piel limpia y con buen color'],
  [21, 28, 'sobrepeso leve, casi complexión media, piel limpia con buen color'],
  [29, 38, 'complexión media y fuerte, sin barriga, piel luminosa y sana'],
  [39, 47, 'delgado y atlético, piel luminosa y sana'],
  [48, 52, 'atlético y fuerte, piel luminosa y sana, sonrisa amplia'],
];

// [semana, nombre corto, pose / ropa / UN elemento simbólico como máximo]
export const WEEKS = [
  [1, 'Semana 1', 'Semana 1 superada', 'de pie y recto, sonrisa tranquila, camiseta azul turquesa y vaqueros; sin elementos'],
  [2, 'Circulación', 'Dos semanas: mejora la circulación', 'trotando ligero, camiseta blanca y pantalón corto azul; un pequeño corazón rojo sobre la cabeza'],
  [3, 'Mente libre', 'Fin del deseo físico', 'sentado en postura de loto con ojos cerrados y gesto sereno, camiseta verde clara; sin elementos'],
  [4, 'Un mes', 'Un mes sin fumar', 'regando una pequeña planta en una maceta, camiseta verde; solo la maceta con la planta'],
  [5, 'En marcha', 'Racha de check-ins', 'caminando con paso decidido y zapatillas nuevas, camiseta gris clara; sin elementos'],
  [6, 'Café sin humo', 'Los antojos que quedan son situacionales (café)', 'tranquilo, sosteniendo una taza de café humeante, jersey azul claro; solo la taza'],
  [7, 'Olfato y gusto', 'Nicotina fuera: vuelven el olfato y el gusto', 'oliendo una flor con los ojos cerrados y una sonrisa de placer, camiseta amarilla; solo la flor'],
  [8, 'Dos meses', 'Dos meses: caminar y subir escaleras cuesta menos', 'subiendo dos peldaños con paso ligero y una mano en la barandilla, sin jadear, camiseta azul; solo los peldaños'],
  [9, 'Dos meses de check-in', '60 días seguidos de check-in', 'tachando con un rotulador rojo un día en un gran calendario de pared, camiseta naranja; solo el calendario'],
  [10, 'Hábito cambiado', 'Día 66: el automático cambió de bando', 'tirando un paquete de tabaco aplastado a una papelera y chocando las manos, camiseta verde; solo la papelera'],
  [11, 'Más allá del hábito', 'Superó los 66 días de media', 'cruzando una línea de meta pintada en el suelo con los brazos en alto, camiseta blanca; solo la línea'],
  [12, 'Días perfectos', 'Treinta días perfectos de misiones', 'marcando tres casillas con una verificación en una libreta de misiones, camisa remangada; solo la libreta'],
  [14, 'Pulmones despejados', 'Función pulmonar mejora', 'inflando con facilidad un globo grande, camiseta roja; solo el globo'],
  [15, 'Mente de estratega', 'Diez reflexiones de mente', 'pensativo y sonriente, sosteniendo una pieza de rey de ajedrez, jersey gris; solo la pieza'],
  [16, 'Raíces en la Palabra', 'Diez reflexiones de fe', 'sentado leyendo un libro grueso con cinta marcapáginas, gesto tranquilo; solo el libro'],
  [17, 'Rutina de reflexión', '21 reflexiones leídas', 'sentado con una taza de té humeante y un cuaderno cerrado a su lado, mirando pensativo hacia arriba; solo la taza y el cuaderno'],
  [18, 'Más fuerte', 'Más resistencia al esfuerzo', 'haciendo una sentadilla con los brazos al frente y gesto de esfuerzo contento, ropa deportiva gris; sin elementos'],
  [19, 'Ahorrador', 'Primeros ahorros importantes', 'sosteniendo con orgullo una hucha de cerdito rosa, camiseta amarilla; solo la hucha'],
  [20, 'Meta comprada', 'Compra su primera meta con lo ahorrado', 'sosteniendo una caja de regalo con lazo, camiseta roja; solo la caja'],
  [21, 'Un mes extra de vida', '30 días de vida recuperados', 'sosteniendo un reloj de arena grande, sonriendo, camisa azul; solo el reloj de arena'],
  [22, 'Ciclista', 'Resistencia aeróbica recuperada', 'de pie junto a una bicicleta, con casco y camiseta ciclista; solo la bicicleta'],
  [23, 'Corredor', 'Respira mejor al correr', 'corriendo con un dorsal con número en el pecho, ropa de correr; sin elementos'],
  [24, 'Muros a mitad', 'Aprendió la mitad de las técnicas de mente', 'colocando un ladrillo en un pequeño muro de ladrillos que le llega a la cintura, ropa de obra sencilla; solo el muro'],
  [25, 'Buen dormir', 'Casi seis meses: duerme mejor', 'durmiendo plácidamente en una cama sencilla con una pequeña luna sobre la cama; sin más'],
  [26, 'Seis meses', 'Seis meses: menos tos y menos falta de aire', 'de pie sobre una pequeña roca con una bandera en la mano, brazos en alto, camiseta verde; solo la roca y la bandera'],
  [27, 'Racha de reflexión', 'Constancia diaria de reflexión', 'escribiendo en un cuaderno con un lápiz, jersey beige; solo el cuaderno'],
  [28, 'Cincuenta reflexiones', '50 reflexiones leídas', 'sentado leyendo un libro abierto con una pequeña vela encendida al lado; solo el libro y la vela'],
  [29, 'Levantarse', 'Fuerza tras tropezar (resiliencia)', 'levantándose desde el suelo apoyando una rodilla y mirando al frente con determinación; sin elementos'],
  [30, 'Muros altos', '75 % de las técnicas aprendidas', 'de pie con un escudo redondo sencillo en el brazo, camiseta azul marino; solo el escudo'],
  [31, 'Trimestre de constancia', '90 días seguidos de check-in', 'sosteniendo con las dos manos una pequeña corona dorada y mirándola con orgullo, camiseta verde; solo la corona'],
  [32, 'Tiempo libre', 'Nuevos hábitos en lugar de fumar', 'tocando una guitarra acústica, camiseta de rayas; solo la guitarra'],
  [33, 'Alegría', 'Buen ánimo sostenido', 'bailando con los brazos en alto, camiseta de colores; sin elementos'],
  [34, 'Tormenta superada', 'Gestiona el estrés sin nicotina', 'bajo un paraguas abierto, sonriendo con calma, chubasquero amarillo; solo el paraguas'],
  [35, 'Comer sano', 'Cuida su alimentación', 'sosteniendo una zanahoria recién cosechada, gorro de paja; solo la zanahoria'],
  [36, 'Fútbol', 'Resistencia para jugar', 'con un balón de fútbol bajo el pie, camiseta de equipo; solo el balón'],
  [37, 'Libre otra vez', 'Superó los 66 días tras una recaída', 'con una paloma blanca posada en la mano extendida, camiseta blanca; solo la paloma'],
  [38, 'Aire puro', 'Tres meses extra de vida recuperados', 'con los brazos abiertos respirando hondo con los ojos cerrados, camiseta verde; sin elementos'],
  [39, 'Nueve meses', 'Nueve meses: cilios y pulmones recuperados', 'de pie con las manos en jarras y gesto orgulloso, camiseta verde; dos pequeños pulmones rosados sanos sobre su cabeza'],
  [40, 'Escalada', 'Más fuerza y aliento', 'con casco de escalada y arnés, agarrando una cuerda; solo la cuerda'],
  [41, 'Kayak', 'Aventuras nuevas', 'sentado remando con un remo doble, chaleco salvavidas; solo el remo'],
  [42, 'Solidario', 'Ayuda a otros con su experiencia', 'sosteniendo una caja de comida para repartir con una sonrisa, camiseta azul; solo la caja'],
  [43, 'Fuerte', 'Fortaleza física', 'cargando una pesa grande sobre los hombros, camiseta sin mangas; solo la pesa'],
  [44, 'Media maratón', 'Hito deportivo', 'cruzando una pequeña cinta de meta con los brazos en alto, ropa de correr; solo la cinta'],
  [45, 'Constante', 'Constancia diaria', 'de pie con el pulgar hacia arriba y gesto seguro, sudadera verde; sin elementos'],
  [46, 'Laurel', 'Cien reflexiones', 'con una corona de laurel verde en la cabeza, camiseta blanca; solo la corona'],
  [47, 'Dos meses de reflexión', '60 días seguidos de reflexión', 'mirando hacia arriba con una pequeña luna llena sobre su cabeza, jersey azul; solo la luna'],
  [48, 'Acampada', 'Disfruta de la naturaleza', 'con una pequeña tienda de campaña a su lado, abrigo de montaña; solo la tienda'],
  [49, 'Campeón', 'Trimestre de fortaleza (90 días de reflexión)', 'levantando un trofeo dorado con los dos brazos, camiseta verde; solo el trofeo'],
  [50, 'Casi un año', 'A punto de cumplir un año', 'con un gorro de fiesta sencillo y sonrisa amplia, camiseta verde; solo el gorro'],
  [51, 'Horizonte', 'Una semana para el año', 'mirando a lo lejos con la mano en visera sobre los ojos y una sonrisa de expectación, camiseta verde; sin elementos'],
  [52, 'Un año libre', 'Un año libre', 'sosteniendo con una mano una corona dorada sencilla delante de él y con la otra mano en el corazón, mirando a cámara con una gran sonrisa, camiseta verde; solo la corona'],
  [13, 'Tres meses', 'Tres meses', 'respirando hondo con una mano en el pecho y los ojos cerrados con gesto sereno, camiseta verde clara; solo un arbolito joven en una maceta a su lado'],
];

// Ya recortadas de la lámina de escala corporal: semanas 0, 13 y 52. Las demás se generan.
export const DONE = [0, 1, 2, 3, 4, 5, 6];

export const bodyFor = w => BODY.find(([a, b]) => w >= a && w <= b)[2];
export const dayFor = w => (w === 52 ? 365 : w * 7);

export function sheetPrompt(weeks) {
  const bodies = weeks.map(bodyFor), same = bodies.every(x => x === bodies[0]);
  const items = weeks.map((w, i) => {
    const e = WEEKS.find(x => x[0] === w);
    if (!e) throw new Error('semana sin definir: ' + w);
    return `(${i + 1}) SEMANA ${w} (día ${dayFor(w)}), hito «${e[2]}»: ${same ? '' : 'cuerpo: ' + bodies[i] + '; '}${e[3]}.`;
  }).join(' ');
  return `Siguiente lámina, mismo formato y mismas reglas (UNA imagen apaisada, 3 versiones del MISMO personaje, fondo verde menta liso, escena limpia, solo el elemento indicado, sin texto). Misma cara, pelo y paleta; la pose y el gesto deben expresar el hito, nada genérico. ${same ? 'Mismo cuerpo en las tres: ' + bodies[0] + '. ' : ''}De izquierda a derecha: ${items}`;
}

if (process.argv[1] && process.argv[1].endsWith('avatar-prompts.mjs') && process.argv.length > 2) {
  console.log(sheetPrompt(process.argv.slice(2).map(Number)));
}

// Láminas del modo recaída (www/img/avatar/r0..r5.png), generadas con estas descripciones (3 por lámina, misma serie):
// python scripts/slice_sheet.py lamina.png r0 r1 r2   y   r3 r4 r5
export const RELAPSE = [
  ['r0', 'Un momento', 'de pie, un único cigarrillo encendido entre los dedos, mirándolo con duda; sobrepeso moderado'],
  ['r1', 'Unas horas', 'sentado en un escalón con hombros caídos, cigarrillo en la boca, ojeras suaves; cenicero con pocas colillas'],
  ['r2', 'Unos días', 'de pie encorvado, cigarrillo en la boca, ojeras marcadas, nube gris de humo; paquete vacío y colillas; sobrepeso marcado'],
  ['r3', 'Semanas', 'sentado en el suelo encorvado, cigarrillo, ojeras muy marcadas, barriga muy redonda; cenicero lleno y dos paquetes vacíos'],
  ['r4', 'Aguantando (≥6 h sin fumar)', 'postura de loto con ojos cerrados respirando; cigarrillo roto en el suelo'],
  ['r5', 'Levantándose (≥24 h sin fumar)', 'de pie firme partiendo un cigarrillo en dos con una sonrisa decidida'],
];
