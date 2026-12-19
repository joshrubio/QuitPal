// Reflexiones diarias: fe (con pasaje bíblico) y mente (psicología de la adicción, con nivel de evidencia).
// Plan: 3 al día durante la primera semana, 2 la segunda, 1 después.
import { VERSES } from './verses.js';

export const EVIDENCE = {
  solida:      'Evidencia sólida',
  moderada:    'Evidencia moderada',
  prometedora: 'Prometedor (ensayos pequeños)',
  mixta:       'Evidencia mixta',
  limitada:    'Evidencia limitada',
  practica:    'Práctica clínica habitual',
};

/* ---------- Fe ---------- */
// Orden de uso: 0–13 primera semana (mañana y noche), 14–20 segunda semana, 21–34 rotación posterior.
export const FE = [
  { id: 'f01', v: 'co1_6_19', title: 'Tu cuerpo, casa de Dios', body: 'Hoy empiezas a cuidar el cuerpo que Dios te ha dado. No es una carga legalista: es gratitud. Cada hora sin fumar es una hora de cuidado.', practice: 'Ora un minuto dando gracias por tu cuerpo y por este primer día.' },
  { id: 'f02', v: 'lm3_22', title: 'Nuevo cada mañana', body: 'Si hoy ha sido duro, mañana amanece con misericordia nueva. No tienes que cargar con el ayer ni con el mañana: solo con hoy.', practice: 'Antes de dormir, entrega a Dios el día de hoy tal como fue.' },
  { id: 'f03', v: 'co1_10_13', title: 'Siempre hay una salida', body: 'La tentación llega, pero Dios promete una salida. Muchas veces la salida es muy concreta: levantarte, beber agua, salir a la calle, llamar a alguien.', practice: 'Escribe tu «salida» para el próximo antojo: ¿qué harás exactamente?' },
  { id: 'f04', v: 'fil4_6', title: 'Entrega la ansiedad', body: 'Los primeros días la ansiedad aprieta. Pablo no dice «no sientas nada», dice: preséntalo todo a Dios con acción de gracias. La paz llega como guardia del corazón.', practice: 'Cuando notes la ansiedad, ora en voz baja una frase corta: «Señor, te lo entrego».' },
  { id: 'f05', v: 'ti2_1_7', title: 'Poder, amor y dominio propio', body: 'El dominio propio no es solo fuerza de voluntad: es algo que Dios te da junto al poder y al amor. No dependes únicamente de ti.', practice: 'Pide en oración dominio propio para hoy, y da un paso concreto (agua, paseo, respiración).' },
  { id: 'f06', v: 'mt11_28', title: 'Descanso para el cansado', body: 'Estás cansado, y los primeros días son agotadores. Jesús no te pide rendimiento: te invita a descansar en Él. Descansar también es parte del camino.', practice: 'Dedica cinco minutos a no hacer nada, solo respirar y estar con Dios.' },
  { id: 'f07', v: 'is41_10', title: 'No temas', body: 'El miedo a no poder, a volver a caer, a «esta vez tampoco». Dios te dice: no temas, yo te esfuerzo, te ayudo, te sostengo. El futuro no tiene que resolverse hoy.', practice: 'Nombra tu mayor miedo de esta semana y preséntaselo a Dios en una frase.' },
  { id: 'f08', v: 'sal46_1', title: 'Amparo en el momento más difícil', body: 'Los días 2 y 3 suelen ser el pico de la abstinencia física. Dios es refugio «en las tribulaciones», no solo cuando todo va bien. Esto pasa.', practice: 'Cuando llegue el antojo, repite el versículo despacio mientras respiras.' },
  { id: 'f09', v: 'fil4_13', title: 'Todo lo puedo, pero no solo', body: 'Este versículo no habla de proezas, sino de contentamiento y de resistir. La fuerza viene de Cristo; tu parte es dar el siguiente paso pequeño.', practice: 'Elige un solo paso para la próxima hora y hazlo.' },
  { id: 'f10', v: 'ro8_1', title: 'Sin condenación', body: 'La culpa que te empuja a esconderte, a sentirte sucio o a fumar otra vez «ya que»… no es el camino de Dios. La condenación paraliza; el arrepentimiento sincero te pone de pie.', practice: 'Si hoy te pesa la culpa, di en voz alta: «En Cristo no hay condenación», y vuelve a lo siguiente que toca.' },
  { id: 'f11', v: 'ga6_9', title: 'No te canses de hacer bien', body: 'Cansarse es normal; el texto promete cosecha «a su tiempo, si no desmayamos». Esta semana siembras. Todavía no ves toda la cosecha y está bien.', practice: 'Anota una cosa buena que ya haya cambiado desde que empezaste.' },
  { id: 'f12', v: 'jn1_1_9', title: 'Confesar y descansar', body: 'Nombrar las cosas ante Dios libera. Confesar no es humillarte: es dejar de cargar a solas. Él es fiel y justo para perdonar y limpiar.', practice: 'Dedica un minuto a hablar con Dios con total sinceridad sobre cómo vas, sin adornar.' },
  { id: 'f13', v: 'jn8_36', title: 'Libre de verdad', body: 'La libertad que Cristo da no es «aguantar sin hacer lo que quieres», sino dejar de ser esclavo de aquello que te dominaba. Una semana libre ya es un testimonio.', practice: 'Dale las gracias a Dios por esta primera semana, incluso si no fue perfecta.' },
  { id: 'f14', v: 'sal103_12', title: 'Un Padre compasivo', body: 'Dios conoce de qué estamos hechos y se acuerda de que somos polvo. Tu fragilidad no lo sorprende, y su misericordia es más grande que tus caídas.', practice: 'Piensa en algo que te avergüence y recuerda: «tan lejos como el oriente del occidente».' },
  { id: 'f15', v: 'pr24_16', title: 'Siete veces cae, siete se levanta', body: 'Este versículo no dice que el justo nunca cae: dice que se levanta. Levantarse rápido es más importante que no tropezar jamás.', practice: 'Escribe un plan por si caes: a quién llamas y qué haces en la primera hora.' },
  { id: 'f16', v: 'stg4_7', title: 'Sométete y resiste', body: 'Primero «sométete a Dios», luego «resiste». No empieza por tu fuerza, empieza por poner el día en sus manos. Resistir después es más ligero.', practice: 'Cada mañana de esta semana, ora antes de revisar el móvil o salir de casa.' },
  { id: 'f17', v: 'mt26_41', title: 'Velad y orad', body: 'Jesús sabe que «el espíritu está presto, pero la carne es débil». Por eso une vigilar con orar: prever tus momentos de riesgo y pedir ayuda antes.', practice: 'Identifica el momento del día más peligroso y ora justo antes de que llegue.' },
  { id: 'f18', v: 'co2_12_9', title: 'En tu debilidad', body: 'Dios no dice «cuando seas fuerte», dice que su poder se perfecciona en la debilidad. Tu límite no es el final: es el lugar donde Él puede actuar.', practice: 'Reconoce hoy una debilidad concreta y pide la gracia de Dios justo ahí.' },
  { id: 'f19', v: 'ef6_10', title: 'Fortaleceos en el Señor', body: 'Efesios habla de armadura: verdad, paz, fe. No es para pelear con tus fuerzas, es para estar firme. Una mente preparada resiste mejor.', practice: 'Escribe tres verdades que te sostienen cuando llega el antojo.' },
  { id: 'f20', v: 'ec4_9', title: 'No camines solo', body: 'Si uno cae, el otro levanta a su compañero. Decirle a alguien de confianza que estás dejando de fumar te protege más que callarlo por vergüenza.', practice: 'Escribe hoy a una persona de tu iglesia o familia contándole cómo vas.' },
  { id: 'f21', v: 'fil1_6', title: 'Dios termina lo que empieza', body: 'Dios empezó una buena obra en ti y la perfeccionará. No te toca terminarla de golpe: te toca seguir caminando con Él.', practice: 'Dale gracias por una cosa en la que ya has crecido este mes.' },
  { id: 'f22', v: 'mt6_6', title: 'Tiempo a solas con Dios', body: 'Cada cigarro ocupaba minutos que ahora son tuyos. Jesús habla de entrar «a tu aposento» y orar en secreto. Ese tiempo recuperado puede ser intimidad con Dios.', practice: 'Reserva hoy diez minutos, justo a la hora en que solías fumar, para orar o leer.' },
  { id: 'f23', v: 'ro12_1', title: 'Mente renovada', body: 'Pablo une el cuerpo como ofrenda con la renovación del entendimiento. Cambiar la conducta y cambiar los pensamientos van juntos.', practice: 'Cambia un pensamiento de culpa por una verdad: «soy amado y estoy en proceso».' },
  { id: 'f24', v: 'sal51_10', title: 'Un corazón limpio', body: 'David pide un corazón limpio y espíritu recto, y que no le quite el gozo de su salvación. Pide limpieza y también gozo, no solo castigo.', practice: 'Ora este salmo despacio y detente en la palabra «gozo».' },
  { id: 'f25', v: 'mt5_16', title: 'Tu testimonio', body: 'Otros te ven. Tu cambio, sin dramas ni sermones, es una luz. Un testimonio no es perfección: es mostrar lo que Dios hace en alguien real.', practice: 'Piensa en una persona a la que tu cambio podría inspirar y ora por ella.' },
  { id: 'f26', v: 'is40_31', title: 'Nuevas fuerzas', body: 'Los que esperan a Jehová renuevan sus fuerzas. Esperar no es pasividad: es seguir caminando confiando. Tu energía va a volver.', practice: 'Sal a caminar diez minutos orando o escuchando música que te levante.' },
  { id: 'f27', v: 'sal139_14', title: 'Obra maravillosa', body: 'Fuiste hecho de modo formidable y maravilloso. Cuidar lo que Dios hizo es una forma de alabarlo, y empieza por hablarte con respeto.', practice: 'Mírate al espejo y di algo agradecido sobre tu cuerpo, aunque cueste.' },
  { id: 'f28', v: 'pr3_5', title: 'Confía, no te apoyes en ti', body: 'Es fácil apoyarte en tu fuerza de voluntad y agotarte. Proverbios invita a confiar y reconocerlo en todos tus caminos, incluido este.', practice: 'Cuando notes que te estás «apretando los dientes», pasa a la oración.' },
  { id: 'f29', v: 'co1_9_27', title: 'Dominar el cuerpo', body: 'Pablo habla de disciplina para no quedar descalificado. La disciplina cristiana no es castigo, es entrenamiento para un premio que vale la pena.', practice: 'Escoge un hábito de cuerpo (agua, caminar, dormir) y mantenlo toda la semana.' },
  { id: 'f30', v: 'ro6_14', title: 'Bajo la gracia', body: 'El pecado no se enseñoreará de ti porque no estás bajo la ley, sino bajo la gracia. La gracia no es permiso: es el poder para vivir distinto.', practice: 'Cuando falles en algo pequeño, responde con gracia, no con castigo.' },
  { id: 'f31', v: 'sal37_5', title: 'Encomienda tu camino', body: 'Encomendar es poner en las manos de otro. Pon tu proceso, tu familia y tus finanzas en las manos de Dios, y sigue haciendo tu parte.', practice: 'Anota tres cosas que hoy entregas a Dios y deja de darles vueltas.' },
  { id: 'f32', v: 'jos1_9', title: 'Esfuérzate y sé valiente', body: 'Dios le dice a Josué que sea valiente porque Él estará con él. La valentía no es ausencia de miedo: es avanzar acompañado.', practice: 'Haz hoy algo que te dé un poco de miedo y que sume a tu cambio.' },
  { id: 'f33', v: 'ga5_22', title: 'El fruto del Espíritu', body: 'La templanza (dominio propio) aparece como fruto, no como esfuerzo suelto. Un fruto crece con tiempo, cuidado y permanecer en Él.', practice: 'Pregúntate: ¿qué parte de mi día alimenta este fruto y cuál lo ahoga?' },
  { id: 'f34', v: 'ga5_1', title: 'Estad firmes', body: 'Cristo te libertó para libertad: no vuelvas al yugo de la esclavitud. Estar firme es una decisión diaria pequeña, no una gran batalla heroica.', practice: 'Anota la fecha de hoy como un día más de libertad.' },
  { id: 'f35', v: 'heb12_1', title: 'Despójate del peso', body: 'Hebreos habla de despojarse de todo peso y del pecado que asedia. Quitar es parte de correr bien. Fija la mirada en Jesús, no en tu historial.', practice: 'Elimina hoy algo físico que te recuerde al tabaco (mechero, cenicero, bolsa).' },
];

/* ---------- Mente ---------- */
// Orden de uso: 0–6 primera semana (mediodía), 7–13 segunda semana (noche), 14+ rotación.
export const MENTE = [
  { id: 'm01', ev: 'prometedora', title: 'Las ganas son una ola', body: 'Un antojo sube, llega a un máximo y baja. La mayoría pasa en 3–5 minutos (a veces hasta 10). «Surfear» la ola es observarla sin pelear ni ceder: notar dónde la sientes en el cuerpo y respirar mientras pasa.', practice: 'La próxima vez, pon un cronómetro y observa cuánto dura realmente.', src: 'Bowen & Marlatt, 2009', url: 'https://pubmed.ncbi.nlm.nih.gov/20025372/' },
  { id: 'm02', ev: 'moderada', title: 'Un plan «si… entonces»', body: 'Decidir por adelantado qué harás cuando llegue un momento de riesgo aumenta las probabilidades de dejarlo (meta-análisis de 12 estudios, con mucha variabilidad). No improvises en el momento del antojo.', practice: 'Escribe tres frases: «Si [situación], entonces [acción concreta]».', src: 'McWilliams et al., 2019', url: 'https://www.pubmed.gov/31414843/' },
  { id: 'm03', ev: 'practica', title: 'Hoy tu cuerpo se está limpiando', body: 'Los días 2–3 suelen ser el pico de la abstinencia física: irritabilidad, ansiedad, insomnio, ganas. Es la señal de que el cuerpo se reajusta, y baja después. Las cuatro D: retrasa, distrae, respira hondo, bebe agua.', practice: 'Prueba las cuatro D en el siguiente antojo, en orden.', src: 'Smokefree.gov / guías clínicas', url: 'https://smokefree.gov/cravings' },
  { id: 'm04', ev: 'limitada', title: 'No renuncias a nada', body: 'Allen Carr sostiene que el cigarro no aporta placer ni calma: solo alivia la inquietud que la propia nicotina crea. Dos ensayos lo evalúan: uno sin diferencia frente al apoyo especializado del NHS (financiado por la empresa) y otro con mejores resultados pero abierto. Úsalo como reencuadre, no como garantía.', practice: 'Escribe qué «ganabas» realmente con cada cigarro y qué perdías.', src: 'Frings et al., 2020 (Addiction)', url: 'https://openaccess.sgul.ac.uk/111521/3/Frings_et_al-2020-Addiction.pdf' },
  { id: 'm05', ev: 'solida', title: 'Muévete cinco minutos', body: 'Una revisión sistemática de 14 estudios halló que ejercicio breve reduce antojos y síntomas de abstinencia durante el ejercicio y hasta ~50 minutos después. Alivia a corto plazo; no está probado que por sí solo asegure dejarlo.', practice: 'Cuando llegue el antojo, camina rápido o sube escaleras 5 minutos.', src: 'Taylor et al., 2007 (Addiction)', url: 'https://pubmed.ncbi.nlm.nih.gov/17286639/' },
  { id: 'm06', ev: 'practica', title: 'Conoce tus disparadores', body: 'La mayoría de los antojos tienen un gatillo: café, alcohol, sobremesa, estrés, el móvil, ciertas personas. Si los anotas, dejan de ser sorpresas y puedes planificarlos.', practice: 'Anota tus tres disparadores más fuertes y qué harás en cada uno.' },
  { id: 'm07', ev: 'practica', title: 'Soy una persona que no fuma', body: 'Cambiar «estoy intentando dejarlo» por «no fumo» ayuda a anclar la identidad. Cada decisión coherente (rechazar un cigarro, elegir agua) es un voto a favor de quién eres ahora.', practice: 'Di en voz alta: «Soy una persona que no fuma», y haz algo coherente con ello.' },
  { id: 'm08', ev: 'practica', title: 'El «solo uno» no existe', body: 'Muchas recaídas empiezan con «solo uno» o «solo una calada». Una vez más, la nicotina reactiva el circuito que ya estabas apagando. La regla simple y útil: ni una calada.', practice: 'Decide hoy qué le contestarás a tu mente cuando proponga «solo uno».' },
  { id: 'm09', ev: 'mixta', title: 'Un desliz no es una recaída', body: 'Se suele decir que la culpa tras un desliz te empuja a seguir fumando. La evidencia es mixta: en un estudio con diarios electrónicos, la culpa tras el primer desliz no predijo recaída; lo que sí pesó fue la confianza en uno mismo y los deslices repetidos. Mensaje: vuelve rápido, sin castigo.', practice: 'Si caes, vuelve a empezar en la primera hora y anota qué pasó.', src: 'Estudio con diarios electrónicos', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3296289' },
  { id: 'm10', ev: 'limitada', title: 'Háblate como a un amigo', body: 'En un ensayo con 126 fumadores, entrenar la autocompasión redujo el consumo más rápido en personas muy autocríticas. Es una evidencia limitada, pero coincide con el sentido común: el desprecio de uno mismo no suele ayudar a cambiar.', practice: 'Escribe lo que le dirías a un amigo en tu misma situación y léetelo.' },
  { id: 'm11', ev: 'practica', title: 'HALT: hambre, rabia, soledad, cansancio', body: 'Antes de un antojo fuerte, pregúntate si tienes hambre (Hungry), estás enfadado (Angry), solo (Lonely) o cansado (Tired). Cubrir esa necesidad suele bajar el antojo. Es una regla práctica de prevención de recaídas.', practice: 'Cuando notes el antojo, pregúntate HALT y cubre lo que falte.' },
  { id: 'm12', ev: 'solida', title: 'Cambia el pensamiento, no solo la conducta', body: 'El apoyo conductual (terapia cognitivo-conductual) mejora las tasas de abandono en las guías clínicas. Una técnica clave: detectar la frase automática («no puedo», «lo necesito») y sustituirla por otra realista («es una ola, pasa»).', practice: 'Anota un pensamiento negativo de hoy y reescríbelo en versión realista.' },
  { id: 'm13', ev: 'practica', title: 'Premia a tu cerebro', body: 'Fumar era tu recompensa automática. Mientras el cerebro se recalibra, conviene darle otras recompensas pequeñas y rápidas: una comida rica, una serie, música, un paseo, un detalle comprado con lo que ahorras.', practice: 'Elige una recompensa para hoy por cada antojo vencido.' },
  { id: 'm14', ev: 'practica', title: 'El sueño se reajusta', body: 'El insomnio y los sueños intensos son síntomas comunes de la abstinencia en las primeras semanas. Suele mejorar. Cuida el horario, evita cafeína por la tarde y no lo uses como excusa para fumar.', practice: 'Fija una hora de acostarte y apaga pantallas 30 minutos antes.' },
  { id: 'm15', ev: 'prometedora', title: 'Respira con atención', body: 'Los programas de mindfulness para fumadores han mostrado resultados prometedores en ensayos pequeños y medianos, con mayor abstinencia que programas estándar en algunos. Cinco minutos de atención a la respiración entrenan lo mismo que el surf del antojo.', practice: 'Haz 5 minutos de atención a la respiración, sin juzgar los pensamientos.' },
  { id: 'm16', ev: 'practica', title: 'Cuéntaselo a alguien', body: 'Decirlo en voz alta crea compromiso y apoyo. No hace falta contárselo a todos: una o dos personas de confianza, a las que puedas llamar en una mala hora.', practice: 'Escribe hoy a alguien: «Llevo X días sin fumar. Si te escribo un día malo, ¿me contestas?».' },
  { id: 'm17', ev: 'moderada', title: 'Un hábito tarda en reescribirse', body: 'Un estudio sobre formación de hábitos halló una media de 66 días para que una conducta sea automática (entre 18 y 254). Si hoy cuesta, no significa que estés fallando: significa que el hábito aún se está formando.', practice: 'Marca en tu calendario el día 66 como meta intermedia.', src: 'Lally et al., 2009', url: 'https://doi.org/10.1002/ejsp.674' },
  { id: 'm18', ev: 'practica', title: 'Lo que has ganado', body: 'Tu cerebro recuerda más fácil lo que «perdiste» al dejar de fumar. Revisa lo que ganas: dinero, tiempo, respiración, sueño, tranquilidad. Hacerlo visible fortalece la motivación.', practice: 'Abre la pestaña Dinero o la Retrospectiva y anota la cifra que más te sorprende.' },
  { id: 'm19', ev: 'practica', title: 'Prepara tu zona de riesgo', body: 'Alcohol, celebraciones, el café de la sobremesa o una discusión son los clásicos. Prepáralos con un plan: qué pedirás, con quién estarás, cuándo te irás y qué dirás si te ofrecen.', practice: 'Escribe tu plan para el próximo evento de riesgo de esta semana.' },
  { id: 'm20', ev: 'practica', title: 'El alivio no era del cigarro', body: 'Muchos fumadores sienten que el cigarro les relaja. Buena parte de ese alivio es el fin de la propia abstinencia entre cigarros. Sin nicotina, el estrés se gestiona con otras herramientas: respiración, movimiento, hablar, descansar.', practice: 'Elige una herramienta nueva para la próxima vez que sientas estrés.' },
  { id: 'm21', ev: 'solida', title: 'Vuelve a tus razones', body: 'El asesoramiento basado en la motivación propia es parte de las guías. Tus razones personales pesan más que las ajenas. Léelas cuando dudes, no cuando ya estés en medio del antojo.', practice: 'Revisa tu lista de razones en la pestaña Yo y añade una.' },
  { id: 'm22', ev: 'mixta', title: 'Pasa por la señal sin ceder', body: 'Cada vez que ves o hueles una señal (café, mechero, bar) y no fumas, el cerebro aprende que no pasa nada. La idea (extinción) tiene base teórica, pero los resultados de exponerse deliberadamente a las señales son mixtos: hazlo sin forzarte.', practice: 'Pasa cerca de una señal fácil de tu rutina y respira hasta que baje.' },
  { id: 'm23', ev: 'practica', title: 'Ahorra para algo concreto', body: 'Un objetivo tangible hace visible el ahorro. Un «para qué» concreto (un viaje, un regalo, un aparato) vuelve el dinero algo que se disfruta, no solo un número.', practice: 'Abre Dinero, añade una meta de compra y mira cuándo la tendrás.' },
];

/* ---------- Plan diario ---------- */
export const SLOT_TIMES = {
  3: [[8, 30], [14, 0], [21, 30]], // primera semana
  2: [[9, 0], [21, 0]],            // segunda semana
  1: [[20, 30]],                   // después
};

export function slotCount(day) { return day < 7 ? 3 : day < 14 ? 2 : 1; }

/** Entrada correspondiente al día (0 = día en que dejas de fumar) y hueco; `faith` false sustituye fe por mente. */
export function reflectionFor(day, slot, faith = true) {
  let kind, idx;
  if (day < 7) {
    if (slot === 1) { kind = 'mente'; idx = day; }
    else { kind = 'fe'; idx = day * 2 + (slot === 0 ? 0 : 1); }
  } else if (day < 14) {
    if (slot === 0) { kind = 'fe'; idx = 14 + (day - 7); }
    else { kind = 'mente'; idx = 7 + (day - 7); }
  } else {
    const n = day - 14;
    if (n % 2 === 0) { kind = 'fe'; idx = 21 + ((n / 2) % (FE.length - 21)); }
    else { kind = 'mente'; idx = 14 + (((n - 1) / 2) % (MENTE.length - 14)); }
  }
  if (kind === 'fe' && !faith) {
    kind = 'mente';
    idx = (14 + day * 3 + slot) % MENTE.length;
  }
  const entry = kind === 'fe' ? FE[idx] : MENTE[idx];
  return withVerse({ ...entry, kind });
}

function withVerse(e) {
  return e.v ? { ...e, verse: VERSES[e.v] } : e;
}

/** Hoy: hueco(s) con su hora local para un día calendario `date` y el inicio de racha `quitAt`. */
export function slotsForDate(date, quitAt, faith = true) {
  const startDay = new Date(quitAt); startDay.setHours(0, 0, 0, 0);
  const d0 = new Date(date); d0.setHours(0, 0, 0, 0);
  const day = Math.round((d0 - startDay) / 86400000);
  if (day < 0) return [];
  const times = SLOT_TIMES[slotCount(day)];
  return times
    .map(([h, m], slot) => {
      const at = new Date(d0); at.setHours(h, m, 0, 0);
      return { day, slot, at: at.getTime(), key: `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}#${slot}`, ...reflectionFor(day, slot, faith) };
    })
    .filter(s => s.at > quitAt);
}

export function upcomingSlots(from, days, quitAt, faith = true) {
  const out = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(from); d.setDate(d.getDate() + i);
    out.push(...slotsForDate(d, quitAt, faith).filter(s => s.at > from));
  }
  return out;
}
