// Datos de la app. Los tiempos están en minutos desde el último cigarrillo.
// Las fuentes de salud son orientativas (OMS, CDC, American Cancer Society, American Heart Association).
// Los hitos "grit" son de resistencia: no son datos médicos, sirven para mantener el impulso.

const H = 60, D = 1440;

export const MILESTONES = [
  { id: 'm10',   min: 10,        kind: 'grit',   icon: '🔥', xp: 10,   title: 'Decisión tomada', text: 'Diez minutos. Lo más difícil de cualquier intento es empezar, y ya lo hiciste.' },
  { id: 'm20',   min: 20,        kind: 'health', icon: '❤️', xp: 20,   title: 'Pulso y tensión bajan', text: 'A los 20 minutos tu frecuencia cardiaca y tu presión arterial empiezan a normalizarse.', src: 'ACS · CDC' },
  { id: 'm60',   min: H,         kind: 'grit',   icon: '⏱️', xp: 15,   title: 'Primera hora', text: 'Una hora entera. Si aparece el primer antojo, dura 3–5 minutos y se va aunque no hagas nada.' },
  { id: 'm120',  min: 2 * H,     kind: 'health', icon: '🧪', xp: 25,   title: 'Nicotina a la mitad', text: 'La nicotina tiene una vida media de ~2 h: tu cuerpo ya eliminó la mitad de la última dosis. Las ganas que sientas son esa caída, y es temporal.', src: 'Farmacocinética de la nicotina' },
  { id: 'm180',  min: 3 * H,     kind: 'grit',   icon: '🛡️', xp: 20,   title: 'Tres horas firme', text: 'Cada antojo que dejas pasar debilita el hábito. Esto ya es entrenamiento.' },
  { id: 'm240',  min: 4 * H,     kind: 'grit',   icon: '💧', xp: 20,   title: 'Cuatro horas', text: 'Bebe agua, muévete cinco minutos. Los primeros picos suelen venir de la rutina, no del cuerpo.' },
  { id: 'm360',  min: 6 * H,     kind: 'grit',   icon: '🌗', xp: 25,   title: 'Seis horas', text: 'Un cuarto de día. La nicotina en sangre ya es una fracción pequeña de lo que era.' },
  { id: 'm480',  min: 8 * H,     kind: 'health', icon: '🫁', xp: 40,   title: 'El oxígeno vuelve', text: 'A las 8 horas el monóxido de carbono en sangre ha caído mucho y el oxígeno sube hacia niveles normales.', src: 'ACS' },
  { id: 'm720',  min: 12 * H,    kind: 'health', icon: '🩸', xp: 50,   title: 'Sangre sin monóxido', text: 'A las 12 horas el monóxido de carbono en sangre vuelve a niveles normales. Tus órganos reciben más oxígeno.', src: 'CDC' },
  { id: 'm1080', min: 18 * H,    kind: 'grit',   icon: '🌙', xp: 30,   title: 'Casi un día', text: 'Pasar la primera noche es un hito enorme. Duerme sabiendo que ya ganaste el día uno.' },
  { id: 'd1',    min: D,         kind: 'health', icon: '🏁', xp: 100,  title: 'Día 1 completo', text: 'Tu riesgo de infarto ya empieza a bajar. Un día entero sin fumar: esto es el 80 % del camino mental.', src: 'ACS' },
  { id: 'm2160', min: 36 * H,    kind: 'grit',   icon: '⚡', xp: 40,   title: 'Día y medio', text: 'El cuerpo está en plena limpieza. Es normal estar algo irritable o dormir a ratos: es pasajero, suele aliviarse en pocos días y es señal de que está funcionando.' },
  { id: 'd2',    min: 2 * D,     kind: 'health', icon: '👃', xp: 120,  title: 'Nicotina fuera', text: 'La nicotina y sus restos casi han salido. Olfato y gusto empiezan a mejorar (vas a notar olores y sabores que habías olvidado) y los nervios a regenerarse. Tu ropa y tus manos empiezan a dejar de oler a tabaco.', src: 'ACS · CDC' },
  { id: 'm3600', min: 60 * H,    kind: 'grit',   icon: '⛰️', xp: 60,   title: 'La cima del pico', text: 'Los días 2–3 suelen ser el pico de la abstinencia física. Estás en la cima: desde aquí solo se baja.' },
  { id: 'd3',    min: 3 * D,     kind: 'health', icon: '🌬️', xp: 200,  title: 'Bronquios relajados', text: 'La nicotina ya no está en tu cuerpo. Los bronquios se relajan y respiras con más facilidad. El pico físico queda atrás.', src: 'ACS · OMS' },
  { id: 'd4',    min: 4 * D,     kind: 'grit',   icon: '🧗', xp: 60,   title: 'Día 4', text: 'Desde aquí cada día es más ligero que el anterior. Sigue con el agua, el movimiento y los pequeños rituales nuevos.' },
  { id: 'd5',    min: 5 * D,     kind: 'grit',   icon: '🧭', xp: 70,   title: 'Día 5', text: 'Las ganas ahora son más cortas. Aprende a reconocerlas: llegan, suben, bajan.' },
  { id: 'd6',    min: 6 * D,     kind: 'grit',   icon: '🔓', xp: 80,   title: 'Día 6', text: 'Mañana cierras la semana más dura. Ojo con la confianza: ahí empieza la trampa del «solo uno».' },
  { id: 'd7',    min: 7 * D,     kind: 'health', icon: '🏆', xp: 300,  title: 'Semana 1 superada', text: 'Pasaste la semana más difícil. Las ganas son menos frecuentes y más cortas. Empieza la zona de caída (días 8–21): XP doble y atención extra.', src: 'Patrón típico de abstinencia' },
  { id: 'd10',   min: 10 * D,    kind: 'grit',   icon: '🎯', xp: 120,  title: 'Día 10', text: 'Aquí aparece el pensamiento «ya lo controlo, solo uno». Es el mismo cebo de siempre. No muerdas.' },
  { id: 'd14',   min: 14 * D,    kind: 'health', icon: '🫀', xp: 350,  title: 'Dos semanas', text: 'La circulación empieza a mejorar: sin el golpe de cada cigarrillo, los vasos de la piel y las extremidades se relajan (manos y pies menos fríos, mejor color) y la función pulmonar puede subir hasta un 30 % en los próximos meses.', src: 'ACS · estudios de flujo cutáneo' },
  { id: 'd21',   min: 21 * D,    kind: 'health', icon: '🧠', xp: 500,  title: 'Fin del deseo físico (aprox.)', text: 'Entre 3 y 4 semanas los receptores de nicotina del cerebro han vuelto en gran parte a la normalidad. La dependencia física terminó. Lo que queda son hábitos y pensamientos, y eso se desmonta.', src: 'Estudios de neuroimagen · patrón típico' },
  { id: 'd30',   min: 30 * D,    kind: 'health', icon: '🌱', xp: 600,  title: 'Un mes', text: 'Los cilios de tus bronquios (que barren el moco) se van recuperando. Es posible toser algo más al principio: es tu cuerpo sacando el moco acumulado, y baja en las semanas siguientes hasta desaparecer entre 1 y 9 meses. Si la tos dura más de 3 semanas o aparece sangre, consúltalo.', src: 'ACS · NHS' },
  { id: 'd9',    min: 9 * D,     kind: 'health', icon: '🧺', xp: 250,  title: 'Sin olor a tabaco', text: 'Ropa, pelo y manos dejan de cargarse de humo, y tu olfato ya es capaz de notarlo. El aliento también mejora: la boca vuelve a producir saliva con normalidad.', src: 'ACS · guías de salud bucodental' },
  { id: 'd17',   min: 17 * D,    kind: 'health', icon: '🩺', xp: 450,  title: 'Insulina más receptiva', text: 'En estudios con fumadores jóvenes, la sensibilidad a la insulina mejora a las 1–2 semanas de dejarlo, aunque puede ser parcial. Si tienes diabetes, avisa a tu médico: tus dosis pueden cambiar.', src: 'Revisión sobre insulina y abandono del tabaco' },
  { id: 'd25',   min: 25 * D,    kind: 'health', icon: '🦷', xp: 550,  title: 'Encías y dientes', text: 'Las encías recuperan riego; puede haber algún sangrado leve al principio (se ve la inflamación que el tabaco ocultaba) y suele desaparecer en 1–2 semanas con buena higiene. Buen momento para una limpieza dental.', src: 'Tomar & Asma, 2000' },
  { id: 'd40',   min: 40 * D,    kind: 'health', icon: '✨', xp: 620,  title: 'Piel con más luz', text: 'Más oxígeno y más riego en la piel: suele verse más luminosa e hidratada. Las arrugas ya formadas no desaparecen, pero dejan de empeorar a ese ritmo.', src: 'NHS · Smokefree.gov' },
  { id: 'd45',   min: 45 * D,    kind: 'grit',   icon: '🧭', xp: 650,  title: 'Mes y medio', text: 'Los antojos que quedan suelen ser situacionales: café, alcohol, estrés. Ya sabes cómo se apagan, y llevas más de un mes demostrándolo.' },
  { id: 'd42',   min: 42 * D,    kind: 'health', icon: '🧠', xp: 680,  title: 'Cerebro: menos receptores', text: 'En un estudio pequeño de neuroimagen, los receptores de nicotina del cerebro (aumentados por fumar) bajaron hacia niveles de no fumador entre las 6 y las 12 semanas. Es la base biológica de que las ganas físicas se apaguen.', src: 'Cosgrove et al., 2009' },
  { id: 'd60',   min: 60 * D,    kind: 'health', icon: '🚶', xp: 700,  title: 'Dos meses', text: 'Entre las 2 semanas y los 3 meses la circulación mejora y la función pulmonar puede subir hasta un 30 %. Caminar y subir escaleras suele costar menos.', src: 'ACS' },
  { id: 'd66',   min: 66 * D,    kind: 'psych',  icon: '🧬', xp: 800,  title: 'Fin del deseo psicológico (aprox.)', text: 'Los estudios de formación de hábitos hablan de ~66 días de media (entre 18 y 254) hasta que una conducta nueva es automática. Tu «automático» ya cambió de bando.', src: 'Lally et al., 2009' },
  { id: 'd75',   min: 75 * D,    kind: 'psych',  icon: '🪴', xp: 850,  title: 'Más allá del hábito', text: 'Superaste con holgura los ~66 días de media que tarda una conducta en automatizarse. Quedan situaciones raras (celebraciones, estrés fuerte): ya tienes tu plan para ellas.', src: 'Lally et al., 2009' },
  { id: 'd90',   min: 90 * D,    kind: 'health', icon: '🌳', xp: 900,  title: 'Tres meses', text: 'Circulación y función pulmonar claramente mejores. La mayoría de las situaciones «gatillo» ya no te piden un cigarro.', src: 'ACS' },
  { id: 'd120',  min: 120 * D,   kind: 'health', icon: '🧈', xp: 1050, title: 'Colesterol «bueno»', text: 'Dejar de fumar sube el colesterol HDL (unos 2–4 mg/dL de media) y mejora el perfil de grasas en sangre. Una analítica te permite verlo.', src: 'Forey et al., 2013' },
  { id: 'm6',    min: 182 * D,   kind: 'health', icon: '🏔️', xp: 1200, title: 'Seis meses', text: 'Menos tos, menos congestión y menos falta de aire. Tu cuerpo gestiona mejor el estrés sin nicotina.', src: 'ACS' },
  { id: 'm9',    min: 274 * D,   kind: 'health', icon: '🌬️', xp: 1400, title: 'Nueve meses', text: 'Entre 1 y 9 meses la tos, la congestión y la fatiga disminuyen, y los cilios de los bronquios recuperan su función normal.', src: 'ACS' },
  { id: 'd240',  min: 240 * D,   kind: 'health', icon: '💇', xp: 1300, title: 'Pelo y piel, menos daño', text: 'Fumar se asocia a caída del pelo y canas prematuras; dejarlo detiene esa causa de daño, aunque el pelo se renueva despacio y no hay garantía de que rebrote lo perdido.', src: 'Revisión sistemática, 2021' },
  { id: 'y1',    min: 365 * D,   kind: 'health', icon: '👑', xp: 2500, title: 'Un año libre', text: 'El riesgo de enfermedad coronaria baja a aproximadamente la mitad que el de un fumador.', src: 'CDC · AHA' },
  { id: 'y5',    min: 5 * 365 * D,  kind: 'health', icon: '🧠', xp: 4000, title: 'Cinco años', text: 'El riesgo de ictus puede acercarse al de una persona que nunca fumó (2–5 años).', src: 'CDC' },
  { id: 'y10',   min: 10 * 365 * D, kind: 'health', icon: '🌍', xp: 6000, title: 'Diez años', text: 'El riesgo de morir por cáncer de pulmón es aproximadamente la mitad que el de un fumador, y el de cáncer de boca, garganta y laringe también se ha reducido a la mitad o más. Sigue bajando cada año.', src: 'ACS' },
  { id: 'y15',   min: 15 * 365 * D, kind: 'health', icon: '✨', xp: 8000, title: 'Quince años', text: 'El riesgo de enfermedad coronaria es similar al de alguien que nunca fumó.', src: 'ACS · AHA' },
];

MILESTONES.sort((a, b) => a.min - b.min);

// Fases del camino: el riesgo de caer cambia con el tiempo.
export const PHASES = [
  { id: 'pico',   from: 0,  to: 3,        name: 'Pico físico',            emoji: '🔥', color: '#ff6b3d', xpMult: 2,
    desc: 'La nicotina está saliendo de tu cuerpo. Es la parte más intensa, pero también la más corta: el pico llega entre los días 2 y 3.' },
  { id: 'cierre', from: 3,  to: 7,        name: 'Cierre de la semana dura', emoji: '🧗', color: '#ff9a3d', xpMult: 2,
    desc: 'El cuerpo ya está limpio. Lo que queda son rutinas y emociones. Cada día es más ligero que el anterior.' },
  { id: 'caida',  from: 7,  to: 21,       name: 'Zona de caída',           emoji: '⚠️', color: '#ffd23d', xpMult: 2,
    desc: 'La mayoría de las recaídas ocurren entre la semana 2 y la 3: ya no duele, aparece la confianza y el «solo uno». Aquí ganas XP doble por cada antojo vencido.' },
  { id: 'recons', from: 21, to: 66,       name: 'Reconstrucción',          emoji: '🧱', color: '#3dd6a4', xpMult: 1,
    desc: 'Sin dependencia física. Quedan los gatillos (café, alcohol, estrés, sobremesa). Cada uno que superas se apaga para siempre.' },
  { id: 'libre',  from: 66, to: Infinity, name: 'Libertad',                emoji: '🕊️', color: '#5ec8ff', xpMult: 1,
    desc: 'El hábito ya no manda. Mantén la regla de oro: ni una calada.' },
];

export const TIPS = {
  pico: [
    'Las ganas duran 3–5 minutos. No tienes que ganar toda la vida, solo estos minutos.',
    'La ansiedad que sientes es la nicotina saliendo. Es la señal de que estás ganando, no de que te falta algo, y baja en pocos días.',
    'No renuncias a nada: el cigarro no te daba placer, solo calmaba la inquietud que él mismo creaba.',
    'Bebe un vaso de agua despacio. Es el truco más simple y funciona.',
    'Cambia de sitio: sal a la calle, a otra habitación. El antojo es muy dependiente del lugar.',
  ],
  cierre: [
    'Tu cuerpo ya está limpio de nicotina. Lo que sientes ahora es el hábito, no una necesidad física.',
    'Sustituye el ritual: té, chicle, caminar 5 minutos, ducha. Dale a tu mano y a tu boca otro plan.',
    'No digas «no puedo fumar», di «no necesito fumar». Cambia el mensaje de privación por el de libertad.',
    'Cada antojo que pasa sin cigarro debilita el cable del hábito. Estás reprogramándote.',
  ],
  caida: [
    'Trampa clásica: «ya lo controlo, solo uno». La única calada reactiva toda la dependencia.',
    'Si hoy las ganas casi no aparecen y tú te sientes fuerte, es el momento de más cuidado, no de menos.',
    'Piensa en el último intento: ¿cómo cayó? Casi siempre fue «una» en una situación social o de estrés. Prevé esa situación.',
    'Si fumas uno no pierdes todo, pero sí reinicias el reloj de la nicotina. Evita regalarle eso al monstruito.',
    'Avisa a una persona hoy de que estás en la zona de caída. Decirlo en voz alta te protege.',
  ],
  recons: [
    'Los gatillos (café, alcohol, estrés, sobremesa) se apagan uno a uno. Elige cuál vas a desactivar esta semana.',
    'No te pongas a prueba. Tener éxito no demuestra nada; cada día sin humo ya es la victoria.',
    'El estrés no se quita con tabaco: el tabaco lo crea. Ahora puedes comprobar la diferencia.',
  ],
  libre: [
    'La regla de oro: ni una calada. Nunca más hace falta volver a empezar.',
    'Recuerda el primer día. Mira cuánto has ganado desde entonces.',
  ],
};

export const DISTRACTIONS = [
  '💧 Bebe un vaso de agua despacio',
  '🚶 Camina 5 minutos fuera',
  '🚿 Date una ducha o lávate la cara con agua fría',
  '🍬 Mastica chicle o algo crujiente (zanahoria, pipas)',
  '📞 Escribe o llama a alguien',
  '🧩 Haz algo con las manos: apretar una pelota, dibujar, un juego en el móvil',
];

// Misiones diarias: se eligen tres por día, una de cada pool.
export const QUESTS = {
  cuerpo: [
    { id: 'q_agua', dom: 'energia',   text: 'Bebe 2 litros de agua hoy' },
    { id: 'q_camina', dom: 'movimiento', text: 'Camina 10 minutos' },
    { id: 'q_estira', dom: 'cuerpo', text: 'Haz 5 minutos de estiramientos' },
    { id: 'q_duerme', dom: 'energia', text: 'Acuéstate a una hora razonable' },
    { id: 'q_correr', dom: 'movimiento', text: 'Haz 10 minutos de ejercicio que suba el pulso' },
    { id: 'q_piel', dom: 'piel', text: 'Lávate y cuida tu cara con calma' },
    { id: 'q_fruta', dom: 'cuerpo',  text: 'Come una fruta o algo crujiente' },
  ],
  mente: [
    { id: 'q_razon', dom: 'mente',   text: 'Lee tus razones para dejarlo' },
    { id: 'q_respira', dom: 'mente', text: 'Haz una ronda de respiración (botón SOS)' },
    { id: 'q_cuenta', dom: 'orden',  text: 'Mira cuánto dinero has ahorrado' },
    { id: 'q_diario', dom: 'mente',  text: 'Anota cómo te sientes en el check-in' },
    { id: 'q_foco', dom: 'foco', text: 'Una tarea de 25 min sin distracciones' },
    { id: 'q_futuro', dom: 'foco',  text: 'Imagínate dentro de un año sin fumar, 1 minuto' },
  ],
  ritual: [
    { id: 'q_orden', dom: 'orden', text: 'Ordena 10 minutos tu espacio' },
    { id: 'q_cama', dom: 'orden', text: 'Haz la cama nada más levantarte' },
    { id: 'q_cafe', dom: 'orden',   text: 'Toma el café/té sin cigarro' },
    { id: 'q_comida', dom: 'movimiento', text: 'Levántate de la mesa tras comer, sin fumar' },
    { id: 'q_nuevo', dom: 'foco',  text: 'Cambia un ritual de siempre por uno nuevo' },
    { id: 'q_social', dom: 'mente', text: 'Cuéntale a alguien que has dejado de fumar' },
    { id: 'q_trigger', dom: 'foco',text: 'Identifica tu mayor gatillo de hoy' },
  ],
};

// Logros que no dependen únicamente del tiempo. `test(s)` recibe las estadísticas.
export const ACHIEVEMENTS = [
  // Antojos vencidos
  { id: 'c1',   cat: 'Antojos', icon: '🥊', xp: 20,   title: 'Primer antojo vencido',  hint: 'Supera 1 antojo con el botón SOS',   test: s => s.cravings >= 1 },
  { id: 'c5',   cat: 'Antojos', icon: '🛡️', xp: 50,   title: 'Escudo',                 hint: 'Supera 5 antojos',                   test: s => s.cravings >= 5 },
  { id: 'c10',  cat: 'Antojos', icon: '⚔️', xp: 100,  title: 'Guerrero',               hint: 'Supera 10 antojos',                  test: s => s.cravings >= 10 },
  { id: 'c25',  cat: 'Antojos', icon: '🏹', xp: 200,  title: 'Cazador de ganas',       hint: 'Supera 25 antojos',                  test: s => s.cravings >= 25 },
  { id: 'c50',  cat: 'Antojos', icon: '🦁', xp: 400,  title: 'Corazón de león',        hint: 'Supera 50 antojos',                  test: s => s.cravings >= 50 },
  { id: 'c100', cat: 'Antojos', icon: '🐉', xp: 800,  title: 'Domador de dragones',    hint: 'Supera 100 antojos',                 test: s => s.cravings >= 100 },
  // Vuelta tras una recaída
  { id: 'rp1',  cat: 'Vuelta', icon: '⏳', xp: 60,  title: 'Pausa en plena recaída',  hint: 'Vence un antojo (SOS) mientras estás en una recaída', test: s => s.relapseCravings >= 1 },
  { id: 'rp5',  cat: 'Vuelta', icon: '🧗', xp: 150, title: 'Cuesta arriba',           hint: 'Vence 5 antojos durante una recaída',               test: s => s.relapseCravings >= 5 },
  { id: 'rc3',  cat: 'Vuelta', icon: '📜', xp: 60,  title: 'Palabra en la tormenta',  hint: 'Lee 3 fichas del modo recaída',                      test: s => s.relapseRead >= 3 },
  { id: 'rc10', cat: 'Vuelta', icon: '🕯️', xp: 150, title: 'Luz en el camino de vuelta', hint: 'Lee 10 fichas del modo recaída',                  test: s => s.relapseRead >= 10 },
  { id: 'ret1', cat: 'Vuelta', icon: '🌅', xp: 80,  title: 'Otra vez en pie',         hint: 'Retoma el contador tras una recaída',               test: s => s.returns >= 1 },
  { id: 'ret3', cat: 'Vuelta', icon: '🧭', xp: 200, title: 'Siempre hay camino',      hint: 'Vuelve a empezar 3 veces tras recaídas',            test: s => s.returns >= 3 },
  // Constancia
  { id: 'k1',   cat: 'Constancia', icon: '📝', xp: 15,  title: 'Primer check-in',     hint: 'Haz tu primer check-in diario',      test: s => s.checkins >= 1 },
  { id: 'k3',   cat: 'Constancia', icon: '🔗', xp: 60,  title: 'Racha de 3',          hint: 'Check-in 3 días seguidos',           test: s => s.checkinStreak >= 3 },
  { id: 'k7',   cat: 'Constancia', icon: '📆', xp: 150, title: 'Semana de hierro',    hint: 'Check-in 7 días seguidos',           test: s => s.checkinStreak >= 7 },
  { id: 'k14',  cat: 'Constancia', icon: '🗓️', xp: 300, title: 'Quincena inquebrantable', hint: 'Check-in 14 días seguidos',      test: s => s.checkinStreak >= 14 },
  { id: 'k30',  cat: 'Constancia', icon: '💎', xp: 700, title: 'Mes de diamante',     hint: 'Check-in 30 días seguidos',          test: s => s.checkinStreak >= 30 },
  { id: 'k60',  cat: 'Constancia', icon: '🏅', xp: 1200, title: 'Dos meses de check-in', hint: 'Check-in 60 días seguidos',         test: s => s.checkinStreak >= 60 },
  { id: 'k90',  cat: 'Constancia', icon: '👑', xp: 2000, title: 'Trimestre de constancia', hint: 'Check-in 90 días seguidos',       test: s => s.checkinStreak >= 90 },
  { id: 'em3',  cat: 'Constancia', icon: '🫀', xp: 40,  title: 'Escuchando el corazón', hint: 'Registra 3 momentos de ánimo',                  test: s => s.moodEntries >= 3 },
  { id: 'em30', cat: 'Constancia', icon: '📈', xp: 250, title: 'Mapa del ánimo',        hint: 'Registra 30 momentos de ánimo',                 test: s => s.moodEntries >= 30 },
  { id: 'es1',  cat: 'Constancia', icon: '🌤️', xp: 60,  title: 'Estrés sin humo',       hint: 'Pasa un momento de estrés alto sin fumar',       test: s => s.calmStress >= 1 },
  { id: 'es10', cat: 'Constancia', icon: '⛰️', xp: 300, title: 'Hecho para la tormenta', hint: 'Pasa 10 momentos de estrés alto sin fumar',     test: s => s.calmStress >= 10 },
  { id: 'qd1',  cat: 'Constancia', icon: '✅', xp: 30,  title: 'Día perfecto',        hint: 'Completa las 3 misiones de un día',  test: s => s.perfectDays >= 1 },
  { id: 'qd30', cat: 'Constancia', icon: '🌠', xp: 600, title: 'Treinta días perfectos', hint: 'Completa las 3 misiones en 30 días', test: s => s.perfectDays >= 30 },
  { id: 'qd7',  cat: 'Constancia', icon: '🌟', xp: 200, title: 'Siete días perfectos', hint: 'Completa las 3 misiones en 7 días', test: s => s.perfectDays >= 7 },
  // Cigarrillos
  { id: 'n10',   cat: 'Cigarrillos', icon: '🚭', xp: 30,   title: '10 sin fumar',      hint: 'Evita 10 cigarrillos',   test: s => s.cigs >= 10 },
  { id: 'n50',   cat: 'Cigarrillos', icon: '🚭', xp: 80,   title: '50 sin fumar',      hint: 'Evita 50 cigarrillos',   test: s => s.cigs >= 50 },
  { id: 'n100',  cat: 'Cigarrillos', icon: '🚭', xp: 150,  title: 'Un centenar',       hint: 'Evita 100 cigarrillos',  test: s => s.cigs >= 100 },
  { id: 'n500',  cat: 'Cigarrillos', icon: '🚭', xp: 400,  title: 'Quinientos',        hint: 'Evita 500 cigarrillos',  test: s => s.cigs >= 500 },
  { id: 'n1000', cat: 'Cigarrillos', icon: '🚭', xp: 800,  title: 'Mil cigarrillos',   hint: 'Evita 1 000 cigarrillos', test: s => s.cigs >= 1000 },
  { id: 'n5000', cat: 'Cigarrillos', icon: '🚭', xp: 2000, title: 'Cinco mil',         hint: 'Evita 5 000 cigarrillos', test: s => s.cigs >= 5000 },
  // Dinero
  { id: 'e10',   cat: 'Dinero', icon: '🪙', xp: 30,   title: 'Primeras monedas',  hint: 'Ahorra 10',    test: s => s.money >= 10 },
  { id: 'e50',   cat: 'Dinero', icon: '💵', xp: 80,   title: 'Cena pagada',       hint: 'Ahorra 50',    test: s => s.money >= 50 },
  { id: 'e100',  cat: 'Dinero', icon: '💰', xp: 150,  title: 'Cien ahorrados',    hint: 'Ahorra 100',   test: s => s.money >= 100 },
  { id: 'e250',  cat: 'Dinero', icon: '🎁', xp: 300,  title: 'Un capricho',       hint: 'Ahorra 250',   test: s => s.money >= 250 },
  { id: 'e500',  cat: 'Dinero', icon: '✈️', xp: 600,  title: 'Escapada',          hint: 'Ahorra 500',   test: s => s.money >= 500 },
  { id: 'e1000', cat: 'Dinero', icon: '🏝️', xp: 1200, title: 'Mil ahorrados',     hint: 'Ahorra 1 000', test: s => s.money >= 1000 },
  // Vida
  { id: 'v1',  cat: 'Vida', icon: '⏳', xp: 60,  title: 'Un día de vida',    hint: 'Recupera 1 día de vida estimado',    test: s => s.lifeMin >= 1440 },
  { id: 'v7',  cat: 'Vida', icon: '⌛', xp: 200, title: 'Una semana extra',  hint: 'Recupera 7 días de vida estimados',  test: s => s.lifeMin >= 7 * 1440 },
  { id: 'v30', cat: 'Vida', icon: '🌅', xp: 600, title: 'Un mes extra',      hint: 'Recupera 30 días de vida estimados', test: s => s.lifeMin >= 30 * 1440 },
  { id: 'v90', cat: 'Vida', icon: '🌄', xp: 1500, title: 'Tres meses extra',   hint: 'Recupera 90 días de vida estimados', test: s => s.lifeMin >= 90 * 1440 },
  // Mente
  { id: 'r3',  cat: 'Mente', icon: '💌', xp: 40,  title: 'Mis razones',       hint: 'Escribe al menos 3 razones',         test: s => s.reasons >= 3 },
  { id: 'b5',  cat: 'Mente', icon: '🌬️', xp: 50,  title: 'Respirar hondo',    hint: 'Completa 5 rondas de respiración',   test: s => s.breaths >= 5 },
  { id: 'b25', cat: 'Mente', icon: '🧘', xp: 200, title: 'Maestro del aire',  hint: 'Completa 25 rondas de respiración',  test: s => s.breaths >= 25 },
  // Progreso corporal
  { id: 'ev1',   cat: 'Progreso', icon: '🩺', xp: 20,  title: 'Autoconsciente',     hint: 'Haz tu primera autoevaluación',           test: s => s.evals >= 1 },
  { id: 'ev7',   cat: 'Progreso', icon: '📓', xp: 150, title: 'Diario del cuerpo',  hint: 'Haz 7 autoevaluaciones',                  test: s => s.evals >= 7 },
  { id: 'evup',  cat: 'Progreso', icon: '📈', xp: 150, title: 'Mejora notable',     hint: 'Mejora 2 puntos en algo vs. tu inicio',   test: s => s.maxDelta >= 2 },
  { id: 'evall', cat: 'Progreso', icon: '🌅', xp: 400, title: 'Renacido',           hint: 'Respiración, sueño y energía mejores que al inicio', test: s => s.mainUp },
  { id: 'rt1',   cat: 'Progreso', icon: '🔭', xp: 100, title: 'Mirar atrás',        hint: 'Abre la retrospectiva con 7+ días sin fumar', test: s => s.retro },
  // Reflexiones y fortaleza mental
  { id: 'rf1',   cat: 'Fortaleza', icon: '📖', xp: 20,  title: 'Primera reflexión',     hint: 'Lee tu primera reflexión',                 test: s => s.reflRead >= 1 },
  { id: 'rf7',   cat: 'Fortaleza', icon: '🕯️', xp: 70,  title: 'Siete reflexiones',     hint: 'Lee 7 reflexiones',                        test: s => s.reflRead >= 7 },
  { id: 'rf21',  cat: 'Fortaleza', icon: '🪨', xp: 150, title: 'Rutina de reflexión',   hint: 'Lee 21 reflexiones',                       test: s => s.reflRead >= 21 },
  { id: 'rf50',  cat: 'Fortaleza', icon: '🏰', xp: 300, title: 'Cincuenta reflexiones', hint: 'Lee 50 reflexiones',                       test: s => s.reflRead >= 50 },
  { id: 'rfe10', cat: 'Fortaleza', icon: '✝️', xp: 100, title: 'Raíces en la Palabra',  hint: 'Lee 10 reflexiones de fe',                 test: s => s.reflFe >= 10 },
  { id: 'rfm10', cat: 'Fortaleza', icon: '🧠', xp: 100, title: 'Mente de estratega',    hint: 'Lee 10 reflexiones de mente',              test: s => s.reflMente >= 10 },
  { id: 'rfs7',  cat: 'Fortaleza', icon: '🔥', xp: 200, title: 'Constancia diaria',     hint: 'Lee reflexiones 7 días seguidos',          test: s => s.reflStreak >= 7 },
  { id: 'rfs21', cat: 'Fortaleza', icon: '🏔️', xp: 500, title: 'Tres semanas de fortaleza', hint: 'Lee reflexiones 21 días seguidos',     test: s => s.reflStreak >= 21 },
  { id: 'rf100', cat: 'Fortaleza', icon: '🗼', xp: 500, title: 'Cien reflexiones',      hint: 'Lee 100 reflexiones',                      test: s => s.reflRead >= 100 },
  { id: 'rfe25', cat: 'Fortaleza', icon: '🌳', xp: 250, title: 'Raíces profundas',      hint: 'Lee 25 reflexiones de fe',                 test: s => s.reflFe >= 25 },
  { id: 'rfm25', cat: 'Fortaleza', icon: '♟️', xp: 250, title: 'Estratega veterano',    hint: 'Lee 25 reflexiones de mente',              test: s => s.reflMente >= 25 },
  { id: 'rfs30', cat: 'Fortaleza', icon: '🌙', xp: 700, title: 'Un mes de reflexión',   hint: 'Lee reflexiones 30 días seguidos',         test: s => s.reflStreak >= 30 },
  { id: 'rfs60', cat: 'Fortaleza', icon: '🌕', xp: 1200, title: 'Dos meses de reflexión', hint: 'Lee reflexiones 60 días seguidos',       test: s => s.reflStreak >= 60 },
  { id: 'rfs90', cat: 'Fortaleza', icon: '🏯', xp: 2000, title: 'Trimestre de fortaleza', hint: 'Lee reflexiones 90 días seguidos',       test: s => s.reflStreak >= 90 },
  { id: 'ft75',  cat: 'Fortaleza', icon: '🏛️', xp: 450, title: 'Muros altos',           hint: 'Aprende el 75 % de las técnicas de mente', test: s => s.fortress >= 0.75 },
  { id: 'ft50',  cat: 'Fortaleza', icon: '🧱', xp: 300, title: 'Muros a mitad',         hint: 'Aprende la mitad de las técnicas de mente', test: s => s.fortress >= 0.5 },
  { id: 'ft100', cat: 'Fortaleza', icon: '🛡️', xp: 600, title: 'Fortaleza completa',    hint: 'Aprende todas las técnicas de mente',      test: s => s.fortress >= 1 },
  // Metas de compra
  { id: 'g1',    cat: 'Metas', icon: '🎯', xp: 20,  title: 'Con ilusión',         hint: 'Añade una meta de compra',                test: s => s.goalsCreated >= 1 },
  { id: 'g2',    cat: 'Metas', icon: '🛍️', xp: 200, title: 'Premio merecido',     hint: 'Compra una meta con tu dinero ahorrado',  test: s => s.goalsBought >= 1 },
  { id: 'g4',    cat: 'Metas', icon: '☕', xp: 40,  title: 'Me lo merezco',       hint: 'Date tu primer premio desde la cartera',   test: s => s.treats >= 1 },
  { id: 'g5',    cat: 'Metas', icon: '🧾', xp: 150, title: 'Cartera en uso',      hint: 'Date 5 premios desde la cartera',          test: s => s.treats >= 5 },
  { id: 'g3',    cat: 'Metas', icon: '🎁', xp: 500, title: 'Coleccionista de metas', hint: 'Compra 3 metas',                      test: s => s.goalsBought >= 3 },
  // Resiliencia
  { id: 'rs1', cat: 'Resiliencia', icon: '🔄', xp: 100, title: 'Levantarse',   hint: 'Reinicia tras una recaída y llega a las 24 h', test: s => s.attempts >= 1 && s.currentMin >= 1440 },
  { id: 'rs3', cat: 'Resiliencia', icon: '🧱', xp: 400, title: 'Más allá de la zona de caída', hint: 'Tras una recaída, supera 21 días seguidos', test: s => s.attempts >= 1 && s.currentMin >= 21 * 1440 },
  { id: 'rs4', cat: 'Resiliencia', icon: '🕊️', xp: 900, title: 'Libre otra vez',  hint: 'Tras una recaída, supera 66 días seguidos', test: s => s.attempts >= 1 && s.currentMin >= 66 * 1440 },
  // Tiempo: cada cigarrillo se llevaba ~10 min. Lo recuperado y lo reinvertido cuentan.
  { id: 'tf1',  cat: 'Tiempo', icon: '⏳', xp: 100,  title: 'Un día entero recuperado', hint: 'Recupera 24 h de tiempo sin fumar',        test: s => s.freedMin >= 1440 },
  { id: 'tf7',  cat: 'Tiempo', icon: '🗓️', xp: 300,  title: 'Una semana de vida extra', hint: 'Recupera 7 días de tiempo sin fumar',      test: s => s.freedMin >= 10080 },
  { id: 'tf30', cat: 'Tiempo', icon: '🌅', xp: 900,  title: 'Un mes de vida extra',     hint: 'Recupera 30 días de tiempo sin fumar',     test: s => s.freedMin >= 43200 },
  { id: 'ti1',  cat: 'Tiempo', icon: '🌱', xp: 40,   title: 'Primera hora invertida',   hint: 'Invierte 1 h de tu tiempo recuperado',     test: s => s.investMin >= 60 },
  { id: 'ti3',  cat: 'Tiempo', icon: '🧩', xp: 120,  title: 'Tiempo variado',           hint: 'Invierte tiempo en 3 áreas distintas',     test: s => s.investCats >= 3 },
  { id: 'ti10', cat: 'Tiempo', icon: '📚', xp: 250,  title: '10 horas invertidas',      hint: 'Invierte 10 h de tu tiempo recuperado',    test: s => s.investMin >= 600 },
  { id: 'ti50', cat: 'Tiempo', icon: '🏛️', xp: 700,  title: '50 horas invertidas',      hint: 'Invierte 50 h de tu tiempo recuperado',    test: s => s.investMin >= 3000 },
  { id: 'rs2', cat: 'Resiliencia', icon: '📈', xp: 300, title: 'Récord personal', hint: 'Supera tu mejor racha anterior (mín. 1 día)',  test: s => s.bestPrevMin >= 1440 && s.currentMin > s.bestPrevMin },
];

// En qué se puede invertir el tiempo recuperado. Cada área es una categoría para el contador de tiempo.
export const INVEST_CATS = [
  { k: 'move',  icon: '🚶', label: 'Moverme',       hint: 'Caminar, entrenar, bailar' },
  { k: 'learn', icon: '📖', label: 'Aprender',      hint: 'Leer, estudiar, un idioma' },
  { k: 'people', icon: '🤝', label: 'Estar con alguien', hint: 'Familia, amigos, llamar' },
  { k: 'rest',  icon: '😴', label: 'Descansar',     hint: 'Dormir, respirar, parar' },
  { k: 'create', icon: '🎨', label: 'Crear o cuidar', hint: 'Hobbies, cocinar, casa' },
  { k: 'pray',  icon: '🕊️', label: 'Orar o meditar', hint: 'Silencio, Biblia, gratitud', faith: true },
];

export const LEVEL_NAMES = [
  [1, 'Chispa'], [3, 'Respiro'], [5, 'Brote'], [8, 'Raíz'], [12, 'Roble'], [17, 'Bosque'], [24, 'Leyenda'],
];

export const STAGES = [
  { fromDays: 0,   name: 'Agotado' },
  { fromDays: 1,   name: 'Despertando' },
  { fromDays: 3,   name: 'Primer aliento' },
  { fromDays: 7,   name: 'En pie' },
  { fromDays: 21,  name: 'En marcha' },
  { fromDays: 66,  name: 'Renovado' },
  { fromDays: 182, name: 'Fuerte' },
  { fromDays: 365, name: 'Libre' },
];

// Dimensiones en las que evoluciona el personaje. `half` = días para llegar al 50 % (curva de Hill),
// `qw` = peso máximo que aportan las misiones diarias de ese ámbito (los hábitos aceleran la evolución).
export const DOMAINS = [
  { id: 'energia',  icon: '⚡', label: 'Energía',          half: 10, k: 1.2, qw: 0.15,
    tiers: ['Cansado, con ojeras y encorvado', 'Empiezas a despertar con algo de ganas', 'Postura firme y mirada despierta', 'Lleno de energía todo el día'],
    titles: ['Ojeras menos marcadas', 'Despiertas con ganas', 'Energía de sobra', 'Pila infinita'] },
  { id: 'movimiento', icon: '🏃', label: 'Respiración y movimiento', half: 21, k: 1.3, qw: 0.2,
    tiers: ['Te ahogas al moverte', 'Caminas con menos ahogo', 'Subes escaleras sin esfuerzo', 'Corres con soltura'],
    titles: ['Menos ahogo', 'Paso firme', 'Trote ligero', 'Corredor libre'] },
  { id: 'piel',     icon: '✨', label: 'Piel',              half: 45, k: 1.1, qw: 0.15,
    tiers: ['Piel apagada, grisácea y con granitos', 'Algo de color vuelve a tu cara', 'Piel más uniforme y luminosa', 'Piel radiante'],
    titles: ['Vuelve el color', 'Cutis más limpio', 'Piel luminosa', 'Radiante'] },
  { id: 'cuerpo',   icon: '⚖️', label: 'Cuerpo',            half: 90, k: 1.0, qw: 0.4,
    tiers: ['Hinchado y pesado', 'Menos hinchazón, más ligero', 'Cuerpo más ligero y tonificado', 'Atlético y en forma'],
    titles: ['Menos hinchazón', 'Más ligero', 'Tonificado', 'Atlético'] },
  { id: 'mente',    icon: '🧘', label: 'Calma mental',      half: 21, k: 1.2, qw: 0.2,
    tiers: ['Estrés y pensamientos negativos', 'Menos tormenta, algún pensamiento positivo', 'Mente más serena', 'Calma y confianza'],
    titles: ['Se despeja el cielo', 'Pensamientos más amables', 'Mente serena', 'Confianza plena'] },
  { id: 'foco',     icon: '🎯', label: 'Concentración',     half: 30, k: 1.2, qw: 0.2,
    tiers: ['Disperso, te cuesta enfocar', 'Logras enfocar ratos cortos', 'Atención estable', 'Mente afilada y enfocada'],
    titles: ['Menos distracción', 'Foco en ráfagas', 'Atención estable', 'Mente afilada'] },
  { id: 'orden',    icon: '🏠', label: 'Orden',             half: 14, k: 1.3, qw: 0.25,
    tiers: ['Todo desordenado', 'Empiezas a recoger', 'Casa y rutinas ordenadas', 'Todo en su sitio'],
    titles: ['Primer rincón limpio', 'Recoger es costumbre', 'Casa en orden', 'Todo en su sitio'] },
];

export const DOMAIN_TIERS = [0.25, 0.5, 0.75, 0.95];
const DOMAIN_XP = [50, 120, 250, 500];
DOMAINS.forEach(dm => dm.titles.forEach((t, i) => ACHIEVEMENTS.push({
  id: `dom_${dm.id}_${i}`, cat: 'Evolución', icon: dm.icon, xp: DOMAIN_XP[i], title: t,
  hint: `${dm.label} al ${Math.round(DOMAIN_TIERS[i] * 100)} %`, test: s => (s.domains[dm.id] || 0) >= DOMAIN_TIERS[i],
})));

// Autoevaluación corporal (1 = muy mal, 5 = muy bien).
export const EVAL_METRICS = [
  { k: 'breath', icon: '🫁', label: 'Respiración', color: '#5ec8ff', low: 'Me ahogo / tos', high: 'Respiro hondo y libre',
    hint: d => d < 3 ? 'Si aún cuesta, es pasajero: los bronquios se relajan hacia las 72 h y respirar mejora desde ahí.' : d < 21 ? 'Suele notarse más facilidad al subir escaleras o respirar hondo.' : 'La función pulmonar puede seguir mejorando durante meses (hasta ~30 % en 2–3 meses).' },
  { k: 'sleep', icon: '😴', label: 'Sueño', color: '#b69cff', low: 'Duermo fatal', high: 'Duermo profundo',
    hint: d => d < 7 ? 'Es normal dormir peor o soñar más intenso las primeras 1–2 semanas.' : d < 28 ? 'El sueño suele normalizarse entre la 2.ª y la 4.ª semana.' : 'Sin nicotina el sueño suele ser más profundo y reparador.' },
  { k: 'energy', icon: '⚡', label: 'Energía', color: '#ffd23d', low: 'Agotado', high: 'Con muchas ganas',
    hint: d => d < 7 ? 'Algo de cansancio o irritabilidad al inicio es normal y pasajero: suele aliviarse en 2–4 semanas y después la energía sube.' : d < 28 ? 'La energía sube conforme mejoran el oxígeno y la circulación.' : 'Más oxígeno y mejor circulación suelen notarse en el día a día.' },
  { k: 'taste', icon: '👃', label: 'Olfato y gusto', color: '#3dd6a4', low: 'Apagados', high: 'Intensos',
    hint: d => d < 2 ? 'Empieza a mejorar a partir de las 48 h.' : 'Sabores y olores más intensos: es de lo primero que se recupera.' },
];

export const MOODS = [
  { v: 1, e: '😣', t: 'Muy duro' },
  { v: 2, e: '😕', t: 'Difícil' },
  { v: 3, e: '😐', t: 'Normal' },
  { v: 4, e: '🙂', t: 'Bien' },
  { v: 5, e: '😄', t: 'Genial' },
];

export const STRESS_LEVELS = [
  { v: 1, t: 'Calmado' }, { v: 2, t: 'Tranquilo' }, { v: 3, t: 'Algo tenso' }, { v: 4, t: 'Estresado' }, { v: 5, t: 'Al límite' },
];
export const URGE_LEVELS = [{ v: 0, t: 'Ninguna' }, { v: 1, t: 'Algo' }, { v: 2, t: 'Muchas' }];
export const MOOD_SOURCES = [
  { k: 'trabajo', icon: '💼', label: 'Trabajo' }, { k: 'familia', icon: '🏠', label: 'Familia' }, { k: 'pareja', icon: '💞', label: 'Pareja' },
  { k: 'amigos', icon: '🧑‍🤝‍🧑', label: 'Amigos' }, { k: 'dinero', icon: '💶', label: 'Dinero' }, { k: 'deberes', icon: '📋', label: 'Deberes' },
  { k: 'salud', icon: '🩺', label: 'Salud' }, { k: 'soledad', icon: '🌧️', label: 'Soledad' }, { k: 'aburrimiento', icon: '🥱', label: 'Aburrimiento' },
  { k: 'cuerpo', icon: '🫁', label: 'Abstinencia / cuerpo' }, { k: 'sueno', icon: '😴', label: 'Sueño' }, { k: 'bien', icon: '☀️', label: 'Todo en calma' },
];
export const MOOD_PARTS = [
  { k: 'madrugada', label: 'Madrugada', from: 0, to: 6 }, { k: 'manana', label: 'Mañana', from: 6, to: 12 },
  { k: 'tarde', label: 'Tarde', from: 12, to: 20 }, { k: 'noche', label: 'Noche', from: 20, to: 24 },
];

export const SLIP_TRIGGERS = [
  { k: 'estres', icon: '😤', label: 'Estrés', plan: 'Antes de que suba la tensión: 3 respiraciones lentas y 5 minutos caminando. El estrés se baja con movimiento, no con tabaco.' },
  { k: 'alcohol', icon: '🍺', label: 'Alcohol', plan: 'Las próximas semanas evita el alcohol o sal con una hora de vuelta decidida. Es de los disparadores más repetidos en las recaídas.' },
  { k: 'amigos', icon: '👥', label: 'Gente que fuma', plan: 'Avisa antes: «estoy sin fumar». Colócate lejos del humo y ten lista una frase corta y tranquila.' },
  { k: 'aburrimiento', icon: '😶', label: 'Aburrimiento', plan: 'Ten a mano 3 planes de 10 minutos (llamar a alguien, caminar, un juego) para el momento en que aparezca el hueco.' },
  { k: 'emocion', icon: '💔', label: 'Emoción fuerte', plan: 'Ponle nombre a la emoción en voz alta: también pasa en minutos. Escribe una línea en el check-in.' },
  { k: 'comida', icon: '☕', label: 'Café o sobremesa', plan: 'Cambia el orden: al terminar de comer, levántate y cepíllate los dientes enseguida. Cambia el café por té unos días.' },
  { k: 'confianza', icon: '🎯', label: '«Solo uno» / me sentía fuerte', plan: 'La confianza es la trampa: no te pongas a prueba. Cada día sin humo ya es la victoria.' },
  { k: 'otro', icon: '✏️', label: 'Otro', plan: 'Escríbelo en tu historial: saber qué fue vale oro para el próximo intento.' },
];

export const SLIP_MESSAGES = [
  'Una recaída no borra lo que has conseguido: tu XP, tus logros y tu mejor racha se quedan contigo.',
  'Mira qué la provocó: lugar, persona, emoción. Esa información vale oro para el próximo intento.',
  'El reloj de la nicotina empieza de nuevo, pero tu cuerpo ya sabe cómo hacerlo. La segunda vez es más rápida.',
];
