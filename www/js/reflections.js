// Reflexiones diarias: fe (con pasaje bíblico) y mente (psicología de la adicción, con nivel de evidencia).
// Plan: 3 al día durante la primera semana, 2 la segunda, 1 después.
import { VERSES } from './verses.js';
import { HEALTH } from './health.js';
import { VOICES } from './voices.js';
import { FE_MORE } from './fe-more.js';

export const EVIDENCE = {
  solida:      'Evidencia sólida',
  moderada:    'Evidencia moderada',
  prometedora: 'Prometedor (ensayos pequeños)',
  mixta:       'Evidencia mixta',
  limitada:    'Evidencia limitada',
  practica:    'Práctica clínica habitual',
};

/* ---------- Fe ---------- */
// Orden de uso: 0–13 primera semana (mañana y noche), 14–20 segunda semana, 21–58 un día sí y otro no desde el día 14 (cubre hasta el día ~89 sin repetir).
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
  // Mes 2 (días ~42–60): identidad, hábitos, estrés
  { id: 'f36', v: 'co2_4_16', title: 'Renovado de día en día', body: 'Pablo reconoce que lo exterior se desgasta y aun así habla de un interior que se renueva cada día. Tu cambio no es un golpe único: son días pequeños sumándose.', practice: 'Esta noche anota una cosa que hoy fue un poco mejor que hace un mes.' },
  { id: 'f37', v: 'fil3_13', title: 'Olvidar lo que queda atrás', body: 'Pablo no dice que olvide lo que hizo, sino que no vive mirando atrás: prosigue «al blanco». Tus intentos fallidos son información, no sentencia.', practice: 'Escribe una lección de tus recaídas anteriores y cierra ese capítulo con una oración corta.' },
  { id: 'f38', v: 'co2_5_17', title: 'Una criatura nueva', body: 'El texto dice que las cosas viejas pasaron y todo es hecho nuevo. Tu identidad no es «fumador intentando dejarlo»: es alguien a quien Dios está haciendo nuevo.', practice: 'Cambia una frase con la que te describes («siempre recaigo») por una que describa quién eres ahora.' },
  { id: 'f39', v: 'ef4_22', title: 'Vestir el nuevo hombre', body: 'Pablo usa la imagen de quitarse ropa vieja y ponerse ropa nueva, y lo une a renovar la mente. Los hábitos nuevos se «ponen» a diario, como una prenda que acaba siendo tuya.', practice: 'Elige un hábito nuevo de la mañana y hazlo mañana a la misma hora.' },
  { id: 'f40', v: 'sal1_3', title: 'Un árbol junto al agua', body: 'El salmista no describe un árbol que se esfuerza, sino uno plantado junto a corrientes: da fruto «en su tiempo». Lo que meditas cada día es el agua que te mantiene.', practice: 'Lee hoy un salmo completo antes de mirar el móvil.' },
  { id: 'f41', v: 'jn15_5', title: 'Permanecer', body: 'Jesús usa la imagen de la vid: el pámpano no hace fuerza para dar fruto, permanece. Tu constancia nace de permanecer cerca de Dios, no de apretar los dientes.', practice: 'Haz una pausa de un minuto a mediodía solo para estar con Dios.' },
  { id: 'f42', v: 'co1_15_58', title: 'Firmes y constantes', body: 'Pablo cierra un capítulo larguísimo con una instrucción sencilla: estad firmes y constantes porque el trabajo en el Señor no es vano. Los días «normales» también cuentan.', practice: 'Marca hoy como un día cumplido, aunque haya sido uno cualquiera.' },
  { id: 'f43', v: 'p1_5_7', title: 'Echa tu ansiedad sobre Él', body: 'Primero «echando toda vuestra solicitud en él», y después «sed templados y velad». La ansiedad se entrega; la vigilancia se mantiene. Las dos cosas van juntas.', practice: 'Escribe en un papel lo que hoy te agobia y ora poniéndolo en manos de Dios.' },
  { id: 'f44', v: 'is26_3', title: 'Paz para la mente', body: 'La promesa habla de una paz completa para quien mantiene su pensamiento en Dios. No es ausencia de problemas: es dónde apoyas la mente cuando llegan.', practice: 'Cuando un pensamiento te inquiete, vuelve la mente a una frase breve de oración.' },
  { id: 'f45', v: 'mt6_34', title: 'Basta a cada día su afán', body: 'No se te pide controlar los próximos 66 ni 365 días: solo hoy. El tabaco se vence en bloques de un día, y cada uno tiene su propia fuerza.', practice: 'Escribe una sola cosa que harás hoy por tu libertad y suéltala el resto del día.' },
  // Mes 2–3 (días ~60–88): relaciones, celebración, prevención, gratitud, testimonio, esperanza
  { id: 'f46', v: 'pr16_32', title: 'Dueño de tu espíritu', body: 'El que se enseñorea de su espíritu vale más que el que toma una ciudad. El dominio propio es sobre todo calma interior: tardar en irritarte y no reaccionar a la primera.', practice: 'La próxima vez que algo te enfade, cuenta hasta diez y respira antes de responder.' },
  { id: 'f47', v: 'pr27_17', title: 'Hierro con hierro', body: 'Los buenos amigos se afilan. Las personas que te animan a seguir son parte de tu prevención de recaídas, igual que cuidar de dónde y con quién pasas el tiempo.', practice: 'Propón hoy un plan sin humo con alguien que te anime.' },
  { id: 'f48', v: 'sal126_3', title: 'Grandes cosas ha hecho', body: 'El salmo manda detenerse a celebrar lo que Dios hizo. Estás cerca del día 66: celebrar no es presumir, es reconocer una gracia y fortalecer la memoria de lo que has vivido.', practice: 'Celebra con algo concreto (comida, salida, regalo) y da gracias en voz alta.' },
  { id: 'f49', v: 'ga6_2', title: 'Llevad las cargas', body: 'Se te invita a sobrellevar las cargas de otros, no solo a que otros lleven las tuyas. Tu proceso puede ser útil a alguien; y aceptar ayuda también es parte del camino.', practice: 'Pregunta hoy a alguien cómo está de verdad, y escucha sin mirar el móvil.' },
  { id: 'f50', v: 'heb10_24', title: 'Animaos unos a otros', body: 'Hebreos habla de considerarnos unos a otros para animarnos, y de no dejar de reunirnos. El aislamiento es un riesgo clásico de recaída; la comunidad, una protección.', practice: 'Acude esta semana a un grupo, culto o reunión donde te sientas acompañado.' },
  { id: 'f51', v: 'mt7_24', title: 'Casa sobre la roca', body: 'La casa sobre la peña no se libra de la lluvia ni del viento: resiste porque está bien fundada. Preparar tu plan antes de la tormenta es sabiduría, no desconfianza.', practice: 'Repasa por escrito qué harás si llega una crisis grande (pérdida, discusión, mal día).' },
  { id: 'f52', v: 'co1_16_13', title: 'Velad y esforzaos', body: 'Pablo pide vigilancia, firmeza y valentía, y termina con «todo sea hecho con amor». La vigilancia no es paranoia: es cuidar con cariño lo que has ganado.', practice: 'Revisa tu «zona de riesgo» de las próximas dos semanas y prepara una respuesta.' },
  { id: 'f53', v: 'stg1_12', title: 'La corona de vida', body: 'Santiago llama bienaventurado a quien sufre la tentación y la soporta; recibirá la corona de vida. Cada antojo vencido no es solo un trámite: es parte de una promesa.', practice: 'Recuerda el antojo más difícil que has vencido y da gracias por esa victoria.' },
  { id: 'f54', v: 'lc15_20', title: 'El padre que corre', body: 'El hijo vuelve, y «aun estando lejos» el padre lo ve y corre a abrazarlo. Si algún día caes, esta es la imagen de a quién vuelves: no a un juez, sino a un padre.', practice: 'Escribe cómo quieres volver a Dios y a ti mismo si tropiezas, antes de que ocurra.' },
  { id: 'f55', v: 'ts1_5_16', title: 'Gratitud en todo', body: 'Pablo une gozo, oración y gratitud. La gratitud no niega lo difícil: cambia hacia dónde miras. A estas alturas tienes muchos motivos concretos.', practice: 'Escribe tres cosas que has recuperado desde que dejaste de fumar y agradécelas.' },
  { id: 'f56', v: 'col3_15', title: 'Que la paz gobierne', body: 'La paz de Dios debe «gobernar» el corazón, es decir, arbitrar entre pensamientos y decisiones. Y el texto añade: «sed agradecidos». Paz y gratitud caminan juntas.', practice: 'Antes de decidir algo hoy, pregúntate: ¿esto me da paz o me inquieta?' },
  { id: 'f57', v: 'sal40_2', title: 'Un cántico nuevo', body: 'David cuenta cómo Dios lo sacó del lodo, le afirmó los pies y puso en su boca un cántico nuevo, para que muchos lo vieran. Tu historia, contada con humildad, puede ayudar a otros.', practice: 'Escribe tu testimonio en tres frases: cómo estabas, qué ha cambiado, qué te sostiene.' },
  { id: 'f58', v: 'ro15_13', title: 'Esperanza que desborda', body: 'Pablo desea que el Dios de esperanza llene de gozo y paz, hasta abundar en esperanza. No se trata de aguantar con los dientes apretados, sino de mirar adelante con ligereza.', practice: 'Escribe una cosa que esperas con ilusión para los próximos seis meses.' },
  { id: 'f59', v: 'jn1_4_4', title: 'Mayor es el que está en ti', body: 'Juan recuerda que «mayor es el que está en vosotros que el que está en el mundo». Llegas al tercer mes sabiendo que el antojo es una ola, y que no estás solo para enfrentarla.', practice: 'Hoy da gracias por los tres meses de camino y pide que Dios te siga acompañando.' },
];
FE.push(...FE_MORE);

/* ---------- Mente ---------- */
// Orden de uso: 0–6 primera semana (mediodía), 7–13 segunda semana (noche), 14–51 un día sí y otro no desde el día 15 (hasta el día ~89 sin repetir).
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
  { id: 'm14', ev: 'practica', title: 'El sueño se reajusta', body: 'El insomnio y los sueños intensos son síntomas comunes de la abstinencia en las primeras semanas y suelen mejorar entre la 2.ª y la 4.ª semana. Cuida el horario, evita cafeína por la tarde y no lo uses como excusa para fumar.', practice: 'Fija una hora de acostarte y apaga pantallas 30 minutos antes.' },
  { id: 'm15', ev: 'prometedora', title: 'Respira con atención', body: 'Los programas de mindfulness para fumadores han mostrado resultados prometedores en ensayos pequeños y medianos, con mayor abstinencia que programas estándar en algunos. Cinco minutos de atención a la respiración entrenan lo mismo que el surf del antojo.', practice: 'Haz 5 minutos de atención a la respiración, sin juzgar los pensamientos.' },
  { id: 'm16', ev: 'practica', title: 'Cuéntaselo a alguien', body: 'Decirlo en voz alta crea compromiso y apoyo. No hace falta contárselo a todos: una o dos personas de confianza, a las que puedas llamar en una mala hora.', practice: 'Escribe hoy a alguien: «Llevo X días sin fumar. Si te escribo un día malo, ¿me contestas?».' },
  { id: 'm17', ev: 'moderada', title: 'Un hábito tarda en reescribirse', body: 'Un estudio sobre formación de hábitos halló una media de 66 días para que una conducta sea automática (entre 18 y 254). Si hoy cuesta, no significa que estés fallando: significa que el hábito aún se está formando.', practice: 'Marca en tu calendario el día 66 como meta intermedia.', src: 'Lally et al., 2009', url: 'https://doi.org/10.1002/ejsp.674' },
  { id: 'm18', ev: 'practica', title: 'Lo que has ganado', body: 'Tu cerebro recuerda más fácil lo que «perdiste» al dejar de fumar. Revisa lo que ganas: dinero, tiempo, respiración, sueño, tranquilidad. Hacerlo visible fortalece la motivación.', practice: 'Abre la pestaña Dinero o la Retrospectiva y anota la cifra que más te sorprende.' },
  { id: 'm19', ev: 'practica', title: 'Prepara tu zona de riesgo', body: 'Alcohol, celebraciones, el café de la sobremesa o una discusión son los clásicos. Prepáralos con un plan: qué pedirás, con quién estarás, cuándo te irás y qué dirás si te ofrecen.', practice: 'Escribe tu plan para el próximo evento de riesgo de esta semana.' },
  { id: 'm20', ev: 'practica', title: 'El alivio no era del cigarro', body: 'Muchos fumadores sienten que el cigarro les relaja. Buena parte de ese alivio es el fin de la propia abstinencia entre cigarros. Sin nicotina, el estrés se gestiona con otras herramientas: respiración, movimiento, hablar, descansar.', practice: 'Elige una herramienta nueva para la próxima vez que sientas estrés.' },
  { id: 'm21', ev: 'solida', title: 'Vuelve a tus razones', body: 'El asesoramiento basado en la motivación propia es parte de las guías. Tus razones personales pesan más que las ajenas. Léelas cuando dudes, no cuando ya estés en medio del antojo.', practice: 'Revisa tu lista de razones en la pestaña Yo y añade una.' },
  { id: 'm22', ev: 'mixta', title: 'Pasa por la señal sin ceder', body: 'Cada vez que ves o hueles una señal (café, mechero, bar) y no fumas, el cerebro aprende que no pasa nada. La idea (extinción) tiene base teórica, pero los resultados de exponerse deliberadamente a las señales son mixtos: hazlo sin forzarte.', practice: 'Pasa cerca de una señal fácil de tu rutina y respira hasta que baje.' },
  { id: 'm23', ev: 'practica', title: 'Ahorra para algo concreto', body: 'Un objetivo tangible hace visible el ahorro. Un «para qué» concreto (un viaje, un regalo, un aparato) vuelve el dinero algo que se disfruta, no solo un número.', practice: 'Abre Dinero, añade una meta de compra y mira cuándo la tendrás.' },
  // Mes 2 (días ~33–59)
  { id: 'm24', ev: 'practica', title: 'Alcohol: el gatillo más traicionero', body: 'El alcohol baja las defensas y suele acompañar a muchas recaídas. No hace falta renunciar a nada de forma dramática: decide antes de salir cuánto, con quién y a qué hora te vas, y ten lista tu frase para rechazar un cigarro.', practice: 'Escribe tu plan para la próxima ocasión con alcohol: cuánto, con quién y tu frase de rechazo.' },
  { id: 'm25', ev: 'moderada', title: 'Tu ánimo mejora al dejarlo', body: 'Una revisión de 26 estudios observacionales halló que, tras dejar de fumar, la ansiedad, la depresión y el estrés bajan frente a quienes siguen fumando, con un efecto comparable al de los antidepresivos en depresión. Al ser observacional, no prueba causa; pero contradice la idea de que el cigarro relaja.', practice: 'Compara cómo te sientes hoy con cómo te sentías en tu primera semana y anótalo.', src: 'Taylor et al., 2014 (BMJ)' },
  { id: 'm26', ev: 'practica', title: 'Plan A, B y C para el estrés', body: 'El estrés llega sin avisar. Ten tres respuestas listas: A, algo de dos minutos (respirar, agua); B, algo de diez (caminar, llamar a alguien); C, algo que cambie el entorno (salir, ducharte). Elegir entre tres reduce la improvisación.', practice: 'Anota tu A, B y C. Ponlos en una nota fija del móvil.' },
  { id: 'm27', ev: 'moderada', title: 'Cambia el contexto, cambia el hábito', body: 'Los hábitos se disparan por señales del entorno: lugar, hora, compañía. La investigación sobre hábitos sugiere que cambiar el contexto (rutas, horarios, objetos) ayuda a que el hábito antiguo deje de activarse tan fácilmente.', practice: 'Cambia una cosa de tu entorno: el sitio donde tomas café, tu ruta o el orden de tu mañana.' },
  { id: 'm28', ev: 'practica', title: 'Aburrimiento: la excusa disfrazada', body: 'Cuando no hay estímulos, la mente busca lo conocido. El aburrimiento suele disfrazarse de «ganas de fumar». Tener una lista corta de cosas atractivas para esos huecos ayuda más que aguantar.', practice: 'Haz una lista de cinco cosas que puedes hacer en menos de diez minutos y deja la lista a mano.' },
  { id: 'm29', ev: 'moderada', title: 'Peso y comida sin pánico', body: 'Una revisión de ensayos halló que, de media, quien deja de fumar gana unos 4–5 kg en el primer año, buena parte en los primeros meses. Es un efecto frecuente y modesto, suele estabilizarse en unos meses y no es inevitable: sin el aletargamiento del tabaco tienes más energía, y quien la usa para entrenar puede perder peso. Muévete, bebe agua y evita sustituir cigarros por picoteo constante.', practice: 'Elige un tentempié concreto y saludable que tendrás a mano esta semana.', src: 'Aubin et al., 2012 (BMJ)' },
  { id: 'm30', ev: 'practica', title: 'Mitad del camino: celebra', body: 'Celebrar los logros refuerza la conducta. A la altura del mes y medio, hay motivos concretos: dinero, respiración, sueño, orgullo. Elige una recompensa que no sea tabaco ni te haga daño.', practice: 'Decide una recompensa para el día 66 y escríbela en tu calendario.' },
  { id: 'm31', ev: 'solida', title: 'Pedir ayuda funciona', body: 'Las revisiones Cochrane muestran que el asesoramiento conductual individual aumenta las probabilidades de dejar de fumar frente a no tener apoyo. No hace falta tener una crisis para pedirla: un contacto de apoyo desde ya ayuda.', practice: 'Busca el teléfono o servicio de ayuda para dejar de fumar de tu zona y guárdalo en tus contactos.', src: 'Lancaster & Stead, 2017 (Cochrane)' },
  { id: 'm32', ev: 'practica', title: 'Cómo decir «no» sin dar explicaciones', body: 'Cuando alguien te ofrece un cigarro, la respuesta más fuerte es breve: «No, gracias, no fumo». Sin justificarte, sin «estoy intentándolo». Cuanto más corto, menos puerta dejas abierta.', practice: 'Practica en voz alta tu frase de «no, gracias» tres veces.' },
  { id: 'm33', ev: 'practica', title: 'Fiestas y celebraciones', body: 'Celebraciones, bodas, reuniones: alcohol, ambiente y gente que fuma. Funciona ir con un plan: un aliado que sepa que no fumas, algo en las manos, un límite de horario y una salida.', practice: 'Si tienes un evento cercano, díselo hoy a una persona de confianza y pídele que te acompañe.' },
  { id: 'm34', ev: 'practica', title: 'La trampa de «ya lo superé»', body: 'Cuando todo va bien llega una confianza peligrosa: «ya puedo con uno». Casi nunca es una prueba de fuerza; es el mismo cebo de siempre con otro disfraz. Tu regla sigue siendo la misma: ni una calada.', practice: 'Escribe lo que le dirás a ese pensamiento cuando aparezca: «Ya lo he oído antes, gracias, no».' },
  { id: 'm35', ev: 'limitada', title: 'Sueños de fumar', body: 'Muchos exfumadores cuentan sueños en los que fuman y se despiertan con culpa. Es muy frecuente en el relato de personas que han dejado el tabaco y no es una señal de que vayas a recaer: es la mente procesando un hábito que cambia.', practice: 'Si tienes uno, anótalo y recuérdate: «Fue un sueño, no una caída».' },
  { id: 'm36', ev: 'practica', title: 'Escribe una carta a tu yo futuro', body: 'Poner por escrito por qué dejaste de fumar y cómo te sientes ahora te da algo que releer en un día malo. Tu futuro tú agradecerá que hayas dejado una voz de ánimo escrita en tu propio tono.', practice: 'Escribe una carta corta a ti mismo para leer dentro de un año o en una recaída.' },
  { id: 'm37', ev: 'limitada', title: 'Gratitud: un hábito pequeño', body: 'Estudios sobre diarios de gratitud encuentran más bienestar que anotar solo cosas neutras o molestias. La evidencia directa en dejar de fumar es limitada, pero es un hábito barato que combina bien con tu proceso.', practice: 'Esta noche anota tres cosas concretas por las que estás agradecido hoy.', src: 'Emmons & McCullough, 2003' },
  // Mes 2–3 (días ~61–89)
  { id: 'm38', ev: 'practica', title: '¿Qué disparadores quedan?', body: 'A estas alturas algunos gatillos ya no pesan, otros siguen. Revisarlos te permite concentrar la energía en los que quedan: el café de la sobremesa, el estrés laboral, la bebida del fin de semana.', practice: 'Haz dos columnas: «ya no me afecta» y «aún me tienta», y elige uno de la segunda para trabajar.' },
  { id: 'm39', ev: 'practica', title: 'Revisa tu plan «si… entonces»', body: 'Los planes escritos hace semanas pueden estar desfasados: tu vida cambia. Dos minutos de revisión mantienen vivo el plan y te recuerdan lo que ya sabes hacer.', practice: 'Relee tus frases «si… entonces» y actualiza una.' },
  { id: 'm40', ev: 'moderada', title: 'Automático no es inmune', body: 'En el estudio sobre hábitos, la automaticidad llegó en promedio a los 66 días, pero con mucha variación (18–254). Que una conducta sea automática la hace más fácil, no imposible de romper: un día de estrés fuerte puede reabrir el viejo circuito.', practice: 'Escribe una situación que aún podría desestabilizarte y cómo la manejarías.', src: 'Lally et al., 2009' },
  { id: 'm41', ev: 'practica', title: 'Eres alguien que no fuma', body: 'Después de dos meses, tu identidad cambia: ya no estás «esperando» no fumar, simplemente no fumas. Mantén la idea de que un exfumador sigue vigilante con la regla de oro, sin vivir con miedo.', practice: 'Cuéntale a alguien algo que haces ahora distinto desde que dejaste de fumar.' },
  { id: 'm42', ev: 'limitada', title: 'Prevenir recaídas: qué sabemos', body: 'Una revisión Cochrane concluyó que no hay evidencia clara de que programas de prevención de recaídas añadan beneficio en quienes ya dejaron de fumar por su cuenta. Lo que sí se mantiene: conocer tus disparadores, apoyo y un plan para el día malo.', practice: 'Pregúntate qué parte de tu plan realmente te ha funcionado y refuérzala.', src: 'Hajek et al., 2013 (Cochrane)' },
  { id: 'm43', ev: 'practica', title: 'Plan para una crisis grande', body: 'Las crisis grandes (una pérdida, una ruptura, un despido, una enfermedad) son momentos de mucho riesgo. Prepararlo en calma sirve: a quién llamarás, qué harás en las primeras 24 horas y cómo cuidarás sueño y comida.', practice: 'Escribe tres personas a las que llamarías en una crisis grave y guárdalas en tus contactos.' },
  { id: 'm44', ev: 'practica', title: 'La pausa de diez minutos', body: 'Ante una duda fuerte, retrasa la decisión diez minutos: haz otra cosa, bebe agua y vuelve a mirar. La mayoría de los antojos bajan en ese tiempo. Decidir sin urgencia es muy distinto a decidir en el pico.', practice: 'Pon una alarma de diez minutos la próxima vez que dudes y haz otra cosa mientras suena.' },
  { id: 'm45', ev: 'mixta', title: 'Si hubo un desliz: tres pasos', body: 'Un desliz tras dos meses no borra dos meses. Pasos: 1) parar ahí, sin «ya que»; 2) contárselo a alguien y escribir qué lo provocó; 3) volver a tu plan hoy mismo. Culparte no ha demostrado ayudar más que aprender del desliz.', practice: 'Escribe tus tres pasos de rescate por si alguna vez los necesitas.' },
  { id: 'm46', ev: 'practica', title: 'Ayudar a otros te sostiene', body: 'Contar tu proceso a alguien que empieza refuerza tu propia decisión: tienes que recordar tus razones y tus trucos. Hazlo sin sermonear; a veces basta escuchar.', practice: 'Si conoces a alguien que quiere dejarlo, ofrécele escucharle sin darle consejos que no pidió.' },
  { id: 'm47', ev: 'practica', title: 'Viajes, vacaciones y cambios de rutina', body: 'Salir de la rutina quita muchas señales, pero también las rutinas que te protegen. Un viaje, unas vacaciones o un cambio de trabajo pide un plan nuevo: dónde dormirás, cómo comerás, qué momentos serán duros.', practice: 'Si tienes un cambio de rutina próximo, anota dos momentos difíciles y qué harás en cada uno.' },
  { id: 'm48', ev: 'practica', title: 'Antojos tardíos: raros y breves', body: 'Meses después, los antojos suelen ser puntuales y ligados a situaciones (una copa, un disgusto, un olor). Son cortos y siguen la misma regla: surgen, suben, bajan. Reconocerlos como «eco» evita que parezcan un fracaso.', practice: 'La próxima vez que te pase, nómbralo: «Esto es un eco, no un llamado».' },
  { id: 'm49', ev: 'practica', title: 'Confianza que se construye con pruebas', body: 'La confianza en que puedes mantenerlo se alimenta de evidencia: antojos vencidos, días cumplidos, situaciones difíciles superadas. Anotarlas te da pruebas reales cuando la mente dice «no puedes».', practice: 'Anota tres situaciones difíciles que has superado sin fumar desde que empezaste.' },
  { id: 'm50', ev: 'solida', title: 'Si alguna vez vuelves a intentarlo', body: 'Las revisiones Cochrane muestran que la vareniclina y la terapia sustitutiva de nicotina aumentan las probabilidades de dejarlo frente a placebo, sobre todo combinadas con apoyo. Si algún día necesitas otro intento, habla con tu médico: tienes más herramientas que la fuerza de voluntad.', practice: 'Anota el nombre de tu médico o centro de salud por si algún día lo necesitas.', src: 'Revisiones Cochrane sobre tratamientos para dejar de fumar' },
  { id: 'm51', ev: 'practica', title: 'Mira hacia los seis meses y el año', body: 'Las metas largas te dan dirección: seis meses, un año. Ponerles fecha y una recompensa concreta mantiene viva la motivación cuando el entusiasmo del principio ya pasó.', practice: 'Escribe en tu calendario la fecha de los seis meses y una recompensa para ese día.' },
  { id: 'm53', ev: 'practica', title: 'El estrés no es del tabaco', body: 'Durante años el cigarro se pegó a tus momentos tensos: el trabajo, una discusión, una espera. Además, la propia nicotina te dejaba más inquieto entre cigarros. Ahora estás desaprendiendo esa asociación a la vez que el cuerpo se reajusta, así que al principio todo estrés se siente «como antes de fumar». No lo es: es estrés normal, el que la mayoría de la gente maneja cada día sin tabaco, y tú ya lo estás manejando.', practice: 'La próxima vez que notes tensión, ponle nombre («esto es trabajo») y registra el momento en tu diario de ánimo.' },
  { id: 'm54', ev: 'practica', title: 'Mide tu ánimo, no lo adivines', body: 'Anotar cómo estás varias veces al día te da datos en lugar de impresiones: a qué hora bajas, qué situaciones te tensan y cómo cambia con las semanas. Muchas personas prácticas descubren que ponerle número a lo que sienten les ayuda a decidir mejor, y verás con tus propios ojos cómo el estrés va dejando de pedir tabaco.', practice: 'Haz hoy dos registros de ánimo, uno por la mañana y otro por la tarde, y compáralos mañana.' },
  { id: 'm52', ev: 'practica', title: 'Tres meses: lo que has aprendido', body: 'Llegas a los tres meses con herramientas: sabes cómo suben y bajan las ganas, qué te dispara, a quién llamar y qué hacer en un mal día. Eso te pertenece y no se pierde.', practice: 'Resume en cinco líneas lo más importante que has aprendido y guárdalo.' },
];

/* ---------- Salud y voces ---------- */
// Tu cuerpo (datos de salud, de menor a mayor tiempo sin fumar) y voces (relatos reales y experiencias frecuentes), intercaladas.
// Entran en la rotación a partir del día 14: de cada tres reflexiones de mente, la tercera es una de estas.
const HEALTH_SORTED = HEALTH.slice().sort((a, b) => a.min - b.min).map(h => ({ ...h, kind: 'salud' }));
const VOICES_K = VOICES.map(v => ({ ...v, kind: 'voz' }));
export const EXTRA = [];
for (let i = 0; i < Math.max(HEALTH_SORTED.length, VOICES_K.length); i++) {
  if (HEALTH_SORTED[i]) EXTRA.push(HEALTH_SORTED[i]);
  if (VOICES_K[i]) EXTRA.push(VOICES_K[i]);
}
export const EXTRA_BY_ID = Object.fromEntries(EXTRA.map(e => [e.id, e]));

/* ---------- Plan diario ---------- */
// Más contenido cuando más riesgo hay: 3 al día los primeros 21 días (pico físico y zona de recaída: semanas 2-3),
// 2 al día hasta el día 42, 1 al día después. Tras una recaída el plan vuelve a empezar desde el día 0.
export const SLOT_TIMES = {
  3: [[8, 30], [14, 0], [21, 30]],
  2: [[9, 0], [21, 0]],
  1: [[20, 30]],
};

export function slotCount(day) { return day < 21 ? 3 : day < 42 ? 2 : 1; }

/** Tipos de contenido de cada hueco del día (con fe). El resto de tipos se sustituyen si la fe está desactivada. */
function slotTypes(day) {
  if (day < 7) return ['fe', 'mente', 'fe'];
  if (day < 21) return ['fe', 'mente', 'extra'];
  if (day < 42) return day % 2 === 0 ? ['fe', 'extra'] : ['mente', 'fe'];
  return [['fe', 'mente', 'fe', 'extra'][day % 4]];
}

// Sin fe, los huecos de fe se reparten entre mente y salud/voces.
function typesFor(day, faith, feCounter) {
  const t = slotTypes(day);
  if (faith) return t;
  let c = feCounter;
  return t.map(x => (x === 'fe' ? (c++ % 5 % 2 === 0 ? 'extra' : 'mente') : x));
}

// Contadores acumulados por tipo al empezar cada día (para no repetir contenido y poder continuar tras una recaída).
const _cum = { true: [{ fe: 0, mente: 0, extra: 0 }], false: [{ fe: 0, mente: 0, extra: 0 }] };
function countsAt(day, faith) {
  const arr = _cum[faith ? 'true' : 'false'];
  while (arr.length <= day) {
    const d = arr.length - 1, prev = arr[d], next = { ...prev };
    typesFor(d, faith, faith ? 0 : feSlotsBefore(d)).forEach(t => { next[t]++; });
    // en el modo sin fe el contador de «huecos de fe» es el total de huecos de fe del plan original
    arr.push(next);
  }
  return arr[day];
}

// El modo sin fe necesita saber cuántos huecos de fe ha habido: se lleva aparte.
const _feSlots = [0];
function feSlotsBefore(day) {
  while (_feSlots.length <= day) { const d = _feSlots.length - 1; _feSlots.push(_feSlots[d] + slotTypes(d).filter(x => x === 'fe').length); }
  return _feSlots[day];
}

// Contenido pensado para los primeros 3 días tras una recaída.
const RETURN_FAITH = ['m50', 'f10', 'm45', 'f60', 'm10', 'f62', 'm06', 'f14', 'm02'];
const RETURN_PLAIN = ['m50', 'm45', 'm09', 'm21', 'm06', 'm02', 'm19', 'm26', 'm31'];

// Orden de las entradas de salud y voces según cuándo tienen sentido (días sin fumar).
const EXTRA_SORTED = EXTRA.map((e, i) => ({ e, avail: e.kind === 'salud' ? Math.min(21, Math.max(e.quiet ? 14 : 0, e.min / 1440)) : 0 }))
  .sort((a, b) => a.avail - b.avail);

function extraAt(j, day) {
  let item = EXTRA_SORTED[j % EXTRA_SORTED.length];
  if (item.avail > day) {
    const pool = EXTRA_SORTED.filter(x => x.avail <= day);
    item = pool[j % pool.length];
  }
  return { ...item.e };
}

const BY_ID = {};
function byId(id) { if (!BY_ID[id]) BY_ID[id] = FE.find(x => x.id === id) || MENTE.find(x => x.id === id); return BY_ID[id]; }

/** Lo ya consumido en rachas anteriores (cada intento ocupa tantos huecos como días duró). */
function priorOffsets(attempts, faith) {
  const o = { fe: 0, mente: 0, extra: 0 };
  for (const a of attempts || []) {
    const c = countsAt(Math.min(Math.ceil((a.ms || 0) / 86400000), 3000), faith);
    o.fe += c.fe; o.mente += c.mente; o.extra += c.extra;
  }
  return o;
}

/** Entrada correspondiente al día (0 = día en que dejas de fumar) y hueco. `attempts`: rachas anteriores (recaídas). */
export function reflectionFor(day, slot, faith = true, attempts = []) {
  if (attempts.length && day < 3) {
    const list = faith ? RETURN_FAITH : RETURN_PLAIN;
    const e = byId(list[day * 3 + slot]);
    if (e) return withVerse({ ...e, kind: e.id.startsWith('f') ? 'fe' : 'mente' });
  }
  const types = typesFor(day, faith, faith ? 0 : feSlotsBefore(day));
  const type = types[slot];
  const cnt = countsAt(day, faith), prior = priorOffsets(attempts, faith);
  const before = { ...cnt };
  for (let k = 0; k < slot; k++) before[types[k]]++;
  const n = before[type] + prior[type];
  if (type === 'extra') return extraAt(n, day);
  if (type === 'fe') return withVerse({ ...FE[n % FE.length], kind: 'fe' });
  return withVerse({ ...MENTE[n % MENTE.length], kind: 'mente' });
}

function withVerse(e) {
  return e.v ? { ...e, verse: VERSES[e.v] } : e;
}

/** Hoy: hueco(s) con su hora local para un día calendario `date` y el inicio de racha `quitAt`. */
export function slotsForDate(date, quitAt, faith = true, attempts = []) {
  const startDay = new Date(quitAt); startDay.setHours(0, 0, 0, 0);
  const d0 = new Date(date); d0.setHours(0, 0, 0, 0);
  const day = Math.round((d0 - startDay) / 86400000);
  if (day < 0) return [];
  const times = SLOT_TIMES[slotCount(day)];
  return times
    .map(([h, m], slot) => {
      const at = new Date(d0); at.setHours(h, m, 0, 0);
      return { day, slot, at: at.getTime(), key: `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}#${slot}`, ...reflectionFor(day, slot, faith, attempts) };
    })
    .filter(s => s.at > quitAt);
}

export function upcomingSlots(from, days, quitAt, faith = true, attempts = []) {
  const out = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(from); d.setDate(d.getDate() + i);
    out.push(...slotsForDate(d, quitAt, faith, attempts).filter(s => s.at > from));
  }
  return out;
}
