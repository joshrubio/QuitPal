// Mensajes que refuerzan la identidad no fumadora. Solo se usan si hay recaídas registradas.
const fmt = ts => new Date(ts).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
const pl = (n, a, b) => (n === 1 ? a : b);

/** Devuelve los mensajes aplicables: { id, kind, text, cite? }. */
export function identityMessages(c, faith) {
  const m = [];
  const add = (id, kind, text, cite) => m.push({ id, kind, text, cite });

  add('i1', 'identidad', 'No eres alguien que intenta dejar de fumar. Eres alguien que no fuma y está aprendiendo a mantenerlo. Cada día lo confirmas.');
  add('i2', 'identidad', 'Una persona que no fuma también tiene días difíciles. La diferencia es lo que hace después, y tú ya lo estás haciendo.');
  add('i3', 'identidad', 'Cada día sin humo es un voto por la persona que quieres ser. Un mal día no anula todos los demás votos.');
  add('i4', 'identidad', `Has vuelto a elegirlo ${c.attempts + 1} ${pl(c.attempts + 1, 'vez', 'veces')}. Eso es la prueba de que esta decisión es tuya, no una racha de suerte.`);
  add('i5', 'identidad', 'Tu valor no se mide en días seguidos. Se mide en que sigues eligiendo la vida que quieres. Sigue.');
  add('i6', 'identidad', 'Dejar de fumar para siempre se aprende, como un idioma: con práctica, errores y cada vez más fluidez. Tú ya llevas práctica.');

  if (c.totalDays >= 1) add('l1', 'logro', `Sumando todas tus rachas llevas ${c.totalDays} ${pl(c.totalDays, 'día', 'días')} sin fumar. Eso no se borra: es tuyo.`);
  if (c.bestDays >= 1) add('l2', 'logro', `Tu mejor racha es de ${c.bestDays} ${pl(c.bestDays, 'día', 'días')}. Ya sabes que eres capaz de eso, y ahora además sabes qué te hace tropezar.`);
  if (c.cigsSoFar >= 10) add('l3', 'logro', `Has evitado ya unos ${c.cigsSoFar.toLocaleString('es-ES')} cigarros. Cada uno es un pequeño gesto que tu cuerpo agradece.`);
  add('l4', 'logro', 'Tu XP, tus logros y tu récord se quedan contigo tras una recaída. Lo que has construido sigue en pie.');
  if (c.curDays >= 1) add('l5', 'logro', `Llevas ${c.curDays} ${pl(c.curDays, 'día', 'días')} seguidos en esta racha. Esto es lo que has hecho después de tropezar.`);

  if (c.nextTitle && c.nextAt) add('p1', 'proyeccion', `Si sigues así, el ${fmt(c.nextAt)} llegas a «${c.nextTitle}». Tu cuerpo ya está trabajando en ello.`);
  if (c.toBest > 0 && c.curDays >= 1) add('p2', 'proyeccion', `Te faltan ${c.toBest} ${pl(c.toBest, 'día', 'días')} para superar tu mejor racha. Ese récord es tuyo y está a tu alcance.`);
  if (c.toYear != null && c.toYear > 0 && c.yearCigs > 0) add('p3', 'proyeccion', `Dentro de un año, el ${fmt(c.yearAt)}, habrás evitado unos ${c.yearCigs.toLocaleString('es-ES')} cigarros y ahorrado cerca de ${c.yearMoney.toLocaleString('es-ES')} ${c.currency}. Esa persona ya existe: eres tú dentro de un año.`);
  add('p4', 'proyeccion', 'Imagina un año de aquí con esta decisión mantenida: más energía, mejor respiración, más tiempo y más tranquilidad. Cada día de hoy es un ladrillo de ese año.');

  if (c.sinceSlip != null && c.sinceSlip <= 3) add('r1', 'reinicio', 'Hoy es un día 1 con experiencia: ya conoces el camino, los disparadores y cómo se siente. No empiezas de cero, empiezas mejor preparado.');
  if (c.sinceSlip != null && c.sinceSlip >= 7) add('r2', 'reinicio', `Hace ${c.sinceSlip} días que volviste a levantarte y aquí sigues. Eso es mentalidad de no fumador.`);
  if (c.sinceSlip != null && c.sinceSlip >= 21) add('r3', 'reinicio', 'Has pasado la zona en la que más gente cae. Fíjate: ya no estás en modo «aguantar», estás en modo «vivir sin humo».');

  if (faith) {
    add('f1', 'fe', 'Porque siete veces cae el justo, y se torna a levantar.', 'Proverbios 24:16 · Reina-Valera 1909');
    add('f2', 'fe', 'De modo que, si alguno es en Cristo, nueva criatura es: las cosas viejas pasaron; he aquí todas son hechas nuevas.', '2 Corintios 5:17 · Reina-Valera 1909');
    add('f3', 'fe', 'Olvidando ciertamente lo que queda atrás, y extendiéndome a lo que está delante, prosigo al blanco.', 'Filipenses 3:13-14 · Reina-Valera 1909');
  }
  return m;
}

/** Mensaje del día (estable durante el día); `offset` permite pedir otro. */
export function identityOfDay(c, faith, dayNumber, offset = 0) {
  const list = identityMessages(c, faith);
  return list[(dayNumber + offset) % list.length];
}
