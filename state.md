# Estado del proyecto — Aire (app para dejar de fumar)

Última actualización: 2026-12-19. Para el siguiente agente: lee esto primero, luego `README.md` y `docs/BACKLOG.md`.

## Qué es
App gamificada en español para dejar de fumar. Web (HTML/CSS/JS ES modules en `www/`, sin bundler) empaquetada con Capacitor 9 como APK Android (`app.aire.dejardefumar`). Usuario: fumador 10 años, recae siempre, cristiano. Repo público `joshrubio/aire`; cada push a `main` compila y publica `Aire.apk` en la release `latest`.
Descarga estable: https://github.com/joshrubio/aire/releases/latest/download/Aire.apk

## Reglas del usuario (CLAUDE.md global)
- Responder en español. Sin moralizar ni inventar prohibiciones.
- Parar todo servidor/proceso que arranques. Scripts de servidor propios: salida por inactividad a los 30 min.
- Archivos para revisar: enlazarlos como markdown.
- Commits terminan con `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Nunca subir `keystore/` (gitignored). No imprimir `keystore/PASSWORDS.txt`. Haz copia de seguridad: sin esa clave no se puede actualizar el APK instalado.

## Arquitectura
- `www/js/data.js` contenido (hitos, fases, misiones, logros, dominios del personaje, evaluaciones).
- `www/js/engine.js` funciones puras (XP, niveles, dinero, retrospectiva, estadísticas, `reflectionStats`).
- `www/js/store.js` estado en `localStorage` clave `qs_state_v1`.
- `www/js/app.js` UI (pestañas Hoy/Progreso/Dinero/Logros/Yo, SOS, reflexiones, `rescheduleAll`).
- `www/js/character.js` personaje low-poly three.js procedural (API: `mountCharacter`, `updateCharacter`, `window.__char` con `step(seg)` para depurar). Three está recortado en `www/vendor/three-lite.js` (`node scripts/vendor.mjs`; añade clases nuevas en `scripts/vendor.mjs`).
- `www/js/reflections.js` 35 reflexiones de fe + 23 de mente (con nivel de evidencia y fuente); plan 3/2/1 por día (`slotCount`, `reflectionFor`, `upcomingSlots`).
- `www/js/verses.js` GENERADO por `scripts/build-verses.mjs` (Reina-Valera 1909 desde es.wikisource.org). No editar a mano.
- `www/js/native.js` notificaciones locales (`scheduleNotifications`, ids 1000+ hitos, 5000+ reflexiones), aviso de actualización.
- Tests: `npm test` (19 pasan). Android SDK local en `C:\Users\Joshue\android-sdk`; compilar: `cd android && ./gradlew assembleRelease` con variables `KEYSTORE_*`.

## Hecho (v1.0)
Contadores (horas/cigarros/dinero), fases y XP, 30 hitos de salud, logros (incl. Evolución por dominio, Fortaleza), misiones diarias, SOS (temporizador, respiración), dinero con metas y proyecciones, retrospectiva perdido vs ganado, autoevaluación, personaje 3D que evoluciona en 7 dominios, reflexiones de fe/mente con notificaciones locales 3/2/1 (7 días en ventana móvil), interruptor para ocultar fe, exportar/importar datos, CI de APK firmada.

## No verificado
- Notificaciones y APK en un móvil real (solo compilado y firmado; UI probada en navegador).
- Rendimiento del personaje en móviles de gama media (~185 draw calls en el peor caso; si va lento, simplificar colillas).
- Sin sonidos/hápticos de hitos ni widget.

## Siguiente actualización (petición del usuario): expandir reflexiones y logros hasta los meses 2 y 3
1. Reflexiones: hoy solo hay cobertura única hasta el día ~14 y luego rotación de 1/día (`reflectionFor`, día ≥14 cicla 14 fe + 9 mente). Escribir contenido para los días 15–90: pasajes verificados (ampliar `scripts/build-verses.mjs`, no citar de memoria), temas por fase (días 21–30 consolidación; mes 2 identidad, hábitos, estrés, relaciones, celebraciones; mes 3 prevención de recaídas a largo plazo, testimonio, gratitud). Mantener etiqueta de evidencia y fuentes; no sobreafirmar.
2. Logros: añadir hitos de 30/45/60/66/75/90 días (fisiológicos, hábito 66 días, psicológico), logros de fe y mente para meses 2–3, y más hitos de salud (ver tabla WHO/CDC). Ajustar `fortress` (hoy = técnicas de mente leídas / total) al crecer el pool.
3. Revisar que el test "no se repiten en 14 días" (`tests/reflections.test.mjs`) siga cumpliéndose y extenderlo a 90 días.
4. Otras ideas del backlog: sonidos/hápticos, widget, más escenas del personaje.
