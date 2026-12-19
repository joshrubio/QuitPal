# Backlog de ideas (pendiente de implementar)

Ideas pedidas por el usuario durante el desarrollo. Se implementan **después** de cerrar la primera versión descargable.

## 1. Fe (usuario cristiano)

Contexto: fumar genera culpa y sensación de pecado (contra su salud, su economía y su testimonio ante otros), y siente que le roba tiempo e intimidad con Dios. Mucha culpa y pensamientos negativos.

- Reflexiones diarias con pasajes bíblicos, ligadas a la fase del camino (pico físico, cierre de semana 1, zona de caída, reconstrucción, libertad).
- Logros de fe: constancia en la reflexión diaria, "tiempo recuperado para Dios" (minutos que antes se iban en fumar convertidos en tiempo de oración/lectura), testimonio (contárselo a alguien), gratitud.
- Tratar la culpa: gracia y nuevo comienzo tras una recaída (sin condenación), distinguir culpa que paraliza de arrepentimiento que levanta.
- Eje de evolución del personaje (p. ej. "Paz" / "Comunión") y/o integrar en la dimensión Mente.
- **Investigar y verificar cada pasaje** en una versión de dominio público (p. ej. Reina-Valera 1909/1960 según licencia) antes de incluirlo. No citar de memoria. Temas candidatos: el cuerpo como templo (1 Co 6:19-20), tentación y salida (1 Co 10:13), no condenación (Ro 8:1), misericordias nuevas cada mañana (Lm 3:22-23), dominio propio (Gá 5:22-23), caer y levantarse (Pr 24:16), confesión y perdón (1 Jn 1:9), fortaleza (Fil 4:13), descanso/ansiedad (Mt 11:28, Fil 4:6-7).
- Opcional y desactivable: que la sección de fe se pueda ocultar.

## 2. Adicción y cómo vencerla (psicología)

Objetivo: potenciar los logros y construir una "fortaleza" mental en los primeros días y semanas.

- Investigar fuentes sólidas (y marcar el nivel de evidencia: probado / prometedor / anecdótico / caso límite). No todo el material es de tabaco ni está probado.
- Técnicas candidatas: surf del antojo (urge surfing / mindfulness), intenciones de implementación (si-entonces), terapia cognitivo-conductual (distorsiones, "solo uno"), entrevista motivacional (razones propias), prevención de recaídas (disparadores, HALT), autocompasión tras una recaída (efecto de violación de la abstinencia), teoría de la identidad ("soy no fumador"), sustitución de hábitos, regla de los 10 minutos, extinción de condicionamiento, dopamina y recompensas alternativas, Allen Carr (creencias sobre la "ayuda" del cigarro).
- Logros psicológicos: identificar y desactivar disparadores, plan si-entonces escrito, reformular pensamientos, racha de antojos con estrategia, "fortaleza" con muros (cada técnica dominada levanta una parte).
- Mini-lecciones diarias (1–2 minutos) por fase, y ejercicios guiados dentro del botón SOS.

## 3. Notificaciones de reflexiones y logros

- Reflexión diaria como notificación: **3 al día la primera semana, 2 al día la segunda, 1 al día a partir de ahí**. Cada una combina contenido de fe (sección 1) y de psicología de la adicción (sección 2), según la fase.
- Notificaciones de logros: los de tiempo (hitos de salud) ya se programan; para el resto, avisar al abrirse y, donde sea posible, programarlos por adelantado.
- Técnica: no hace falta servidor ni FCM. Son notificaciones locales de Capacitor programadas por adelantado (ventana móvil de unos 7 días, reprogramada cada vez que se abre la app y al cambiar la hora de dejar de fumar). Elegir horarios (p. ej. mañana, mediodía, noche) configurables y respetar un horario de descanso. Android 13+ pide permiso `POST_NOTIFICATIONS`.
- Cada notificación abre la reflexión en la app; marcarla como leída da XP y alimenta los logros de constancia.

## 4. Otros pendientes anotados

- Recordatorios diarios (notificación) para reflexión y check-in.
- Sonidos y háptica en hitos.
- Widget de inicio con el contador.
