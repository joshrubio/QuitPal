# Estado del proyecto — QuitPal (app para dejar de fumar)

Última actualización: 2026-12-19. Para el siguiente agente: lee esto primero, luego `README.md` y `docs/BACKLOG.md`.

## Qué es
App gamificada en español para dejar de fumar. Web (HTML/CSS/JS ES modules en `www/`, sin bundler) empaquetada con Capacitor 9 como APK Android (`app.quitpal`). Usuario: fumador 10 años, recae siempre, cristiano. Repo público `joshrubio/QuitPal`; cada push a `main` compila y publica `QuitPal.apk` en la release `latest`.
Descarga estable: https://github.com/joshrubio/QuitPal/releases/latest/download/QuitPal.apk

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
- `www/js/avatar.js` avatar pixel art (ChatGPT): un sprite por semana (0–52) en `www/img/avatar/wNN.png`; `avatar-index.js` lo genera `scripts/slice_sheet.py` (recorta láminas de 3 personajes y quita el fondo). Prompts por semana, ligados a hitos/logros, en `scripts/avatar-prompts.mjs` (`node scripts/avatar-prompts.mjs 7 8 9`). El personaje 3D está descartado y eliminado.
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

## Hecho (v1.1, sin publicar aún): meses 2–3
- 24 pasajes nuevos en `scripts/build-verses.mjs` (verificados al descargarlos; el script tolera páginas de Wikisource con capítulo mal numerado).
- Reflexiones: FE 59 y MENTE 52. Del día 14 al 89 una al día alternando fe/mente sin repetir (38 + 38); desde el día 90 rota con ventanas de 14 días sin repetición. Con la fe oculta, secuencia propia de mente.
- Fuentes de mente nuevas solo donde se conocen (Taylor 2014 BMJ, Aubin 2012 BMJ, Lancaster & Stead 2017, Hajek 2013, Emmons & McCullough 2003, Lally 2009); el resto va como «práctica clínica» sin cita. Conviene verificar las citas antes de darlas por definitivas.
- Hitos nuevos: d45, d60, d75, m9. Logros: k60, k90, qd30, v90, rf100, rfe25, rfm25, rfs30/60/90, ft75, rs3, rs4. `fortress` ya se ajusta solo al tamaño del pool (el progreso previo baja al ampliar).
- Tests: 21 pasan (ampliados a 90 días).

## Pendiente
- Publicar (push a main compila la APK) y probar en móvil real.
- Sonidos/hápticos de hitos, widget, más escenas del personaje, logros de fe específicos (testimonio, tiempo para Dios) que requieren nuevas estadísticas.

## Avatar pixel art (en curso)
- Hechas (sprites integrados): semanas 0–6, 13 y 52. Faltan 7–12, 14–51 (en láminas de 3). El sprite mostrado es el de la última semana disponible ≤ la actual.
- Reglas: escena limpia (máx. un elemento), cuerpo con sobrepeso al inicio que adelgaza y piel que mejora, misma cara/pelo/paleta.

## Salud, voces y tiempo (hecho)
- `www/js/health.js`: 18 datos de salud con fuente y nivel de evidencia (olor, aliento, tos, sangre al toser, circulación y regulación térmica, piel, pelo, dientes, glucosa, peso, grasas, energía, cerebro). Alimenta la tarjeta «Tu cuerpo, por áreas» (Progreso › Cuerpo), las reflexiones y el SOS.
- `www/js/voices.js`: 4 relatos reales de los CDC (parafraseados, con enlace) y 8 «experiencias frecuentes» rotuladas como tales. Sin personas inventadas.
- Reflexiones: del día 14 en adelante, 1 de cada 3 reflexiones de mente es de salud o voces (`EXTRA` en reflections.js; tipos `salud` y `voz`).
- Hitos nuevos (d9, d17, d25, d40, d42, d120, d240) y textos mejorados (olfato, circulación, tos). `MILESTONES` se ordena por tiempo.
- Contador de tiempo: `SMOKE_MIN_PER_CIG = 10`; `E.timeStats`; pestaña Dinero › Tiempo (pasado vs recuperado vs reinvertido) y registro de reinversión (`state.timeInvest`) con XP y 7 logros nuevos (categoría Tiempo).
- SOS Wrapped: diapositivas `tiempo2` y `salud` y frases nuevas.
- Correcciones honestas: dejar de fumar no adelgaza por sí solo (ganancia media 4–5 kg); la tos puede aumentar al principio; sangre al toser siempre requiere consulta.

## Pendiente
- Avatar: los sprites con objetos altos sobre la cabeza (semanas 39, 47, 49, 50) salen con el personaje algo más pequeño; igualar la escala cortaría esos objetos, así que se dejó así.
- Verificar con un médico o fuente propia las afirmaciones de salud antes de difundir la app.

## Copia en la nube (Google Drive) — PENDIENTE, necesita al usuario
Decisión del usuario: copia automática en su Google Drive (carpeta privada de la app) para no perder datos al desinstalar o cambiar de móvil. Hoy solo hay copias internas (cada 6 h y antes de acciones destructivas) y el respaldo automático de Android (`allowBackup`), que no está verificado con APK instalado fuera de Play Store.
Pasos que debe hacer el usuario (unos 15 min, consola de Google Cloud):
1. Crear un proyecto en Google Cloud y activar la API de Google Drive.
2. Configurar la pantalla de consentimiento OAuth (usuario de prueba: su cuenta) con el ámbito `drive.appdata`.
3. Crear una credencial OAuth de tipo Android: nombre de paquete `app.quitpal` y la huella SHA-1 de la clave de firma de `keystore/` (Claude puede obtenerla sin mostrar contraseñas).
4. Crear también un ID de cliente web si el plugin de inicio de sesión lo pide, y pasarle a Claude solo los ID públicos (nunca claves secretas ni contraseñas).
Pasos de Claude después: añadir plugin nativo de inicio de sesión de Google, guardar/restaurar el JSON en `appDataFolder`, mostrar el estado en Yo › Mis datos, y comprobar que la compilación del APK (GitHub Actions) sigue funcionando. El inicio de sesión real solo se puede probar en el móvil.

## Recaída y panorama (hecho)
Flujo «He fumado» acompañado (disparadores, lo que conservas, plan de 72 h), mensajes de identidad solo con recaídas registradas (Hoy y SOS), calendario «Tu año, día a día» en Progreso › Evolución.


## Cadencia de contenido (hecho)
- 3 reflexiones/dia los primeros 21 dias, 2 hasta el dia 42, 1 despues (reflections.js: slotCount, slotTypes).
- Tras una recaida el plan vuelve a empezar (dia 0) con contenido de regreso (RETURN_FAITH/RETURN_PLAIN) y continua sin repetir lo ya visto.

## Animaciones y cartera (hecho)
- www/js/avatar-fx.js: particulas de pixeles por semana (humo, vapor, destellos, confeti...) en un canvas sobre el sprite + respiracion CSS. Se desactiva con prefers-reduced-motion. Para ajustar posiciones: tabla FX (x,y en % del sprite).
- Cartera (Dinero > Cartera, www/js/wallet.js): dinero disponible (ahorro - metas - premios) y tiempo sin estrenar (recuperado - reinvertido). Gastar crea premios (state.wallet) o tiempo (timeInvest con name). El SOS tiene la diapositiva "Lo que te has dado" (metas, premios y tiempo).

## Modo recaída (acompañamiento) — hecho
- `appId` ahora `app.quitpal` (paquete Java movido a `app/quitpal`); un APK anterior con el id viejo no se actualiza encima (decidido: aún se está probando).
- Estado nuevo: `relapse` (activa: `{start, cigs[], lastAt, triggers, why}`) y `relapses[]` (superadas). `store.js`: `beginRelapse`, `logCig`, `undoCig`, `resumeFromRelapse`. Al registrar «He fumado» ya no se salta a «volver a empezar»: se abre el modo recaída (`renderRelapse` en `app.js`), que dura lo que haga falta.
- `www/js/relapse.js`: resumen puro (`relapseSummary`), mensajes por etapa (momento <3 h, horas <24 h, días <7 d, semanas), escalones de vuelta, SOS propio de recaída. El micro-contador y sus hitos reutilizan `MILESTONES` con `quitAt = último cigarro`.
- Volver a dejarlo: el contador se reanuda desde el último cigarro (editable entre ese instante y ahora). Notificaciones en recaída: hitos de las primeras 48 h desde el último cigarro y un aviso suave cada mañana 7 días.
- Logros nuevos (categoría «Vuelta»): `rp1`, `rp5`, `ret1`, `ret3`. El panorama del año marca como recaída los días con cigarros anotados.
- Citas por verificar: Marlatt y Gordon 1985 (efecto de violación de la abstinencia), Parrott 2003 (el cigarro alivia la abstinencia que crea), Cochrane (medicación). Las cifras de CO (~5 h) y nicotina (~2 h) vienen de `engine.js`.
- No verificado: notificaciones y la pantalla en un móvil real; solo probado en navegador (vista móvil) y con tests (`tests/relapse.test.mjs`).

## Modo recaída, fase 2 — hecho
- Paquetes: `state.relapseBuys` (`logPack`/`undoPack`). Restan de la cartera (`spentTotal` incluye `relapseSpent`), mueven las metas (`relapseWallet`: retraso en días) y `projectBalance` descuenta el ritmo de recaída (`relapseRate` = últimas 24 h, mínimo 12 h). Cada cigarro de una recaída resta `SMOKE_MIN_PER_CIG` de `timeBalance`.
- Patrón (`relapsePattern`): tanteo / golpe / escalada / bajando según las primeras 24 h, las últimas 24 h y el hábito previo; `patternMessage` da el texto sin culpa.
- 23 fichas desbloqueables (`RELAPSE_CARDS`, `relapseCards`) por tiempo, antojos, paquetes, cigarros, patrón o racha previa; las de fe usan RV1909 (6 pasajes nuevos en `scripts/build-verses.mjs`, `verses.js` regenerado) y tienen versión sin fe. Lectura en `state.relapseRead` (+8 XP, logros `rc3`, `rc10`).
- Icono de notificaciones: `ic_stat_quitpal` (brote blanco, 5 densidades) + `plugins.LocalNotifications.smallIcon` en `capacitor.config.json`.
- Citas nuevas por verificar: Kelly et al. 2010, Bowen y Marlatt 2009, Brandon et al. 1990.

## Ahorro por paquetes enteros — hecho
- `E.savedMoney`/`savedPacks`/`packsAvoided`: el ahorro cuenta paquetes que habrías tenido que comprar (`ceil`), no céntimos por cigarro. `state.packLeft` (cigarros que quedaban en el paquete al empezar la racha; 0 = terminado) y `attempts[].packLeft`. Se pide en el alta, en «Mi hábito» y al retomar tras una recaída (sugerido con `packLeftGuess`). Lo usan balance, contador de Hoy, resumen de Dinero, logros y SOS.
- Las proyecciones futuras y la retrospectiva siguen siendo lineales (aprox.). Los datos antiguos asumen paquete terminado (sobrante 0).

## Batería y segundo plano — hecho
- El bucle de la interfaz (1 s) se detiene con la app en segundo plano y se reanuda al volver; `checkProgress` corre cada 10 s (antes cada 1 s). Las notificaciones las programa Android (sin servicios ni wake locks en el manifiesto).
- `render(true)` (refresco por minuto) solo repinta si el HTML cambió y conserva el personaje (sin recargar sprite ni reiniciar partículas).
- `rescheduleAll` no reprograma si la lista de notificaciones no cambió (firma `lastSchedSig`); antes cancelaba y reprogramaba todo cada vez que se abría la app o se anotaba un cigarro.
- Partículas del personaje (`avatar-fx.js`): ~20 fps con espera real, pausa fuera de pantalla/en segundo plano, interruptor «Efectos animados» en Yo › Ajustes (`state.fxOff`) y apagado automático con batería ≤20 % sin cargar. El pulso del botón SOS anima solo opacidad (compositor), no `box-shadow`.
- No medido en un móvil real: conviene comparar el consumo de batería en Ajustes de Android tras un día de uso.

## Optimización de carga y avatares de recaída
- Sprites cuantizados a 96 colores (de 5,5 MB a ~0,8 MB); copia automática comprueba el intervalo antes de parsear; `checkUpdate` cacheada 6 h.
- Avatares de recaída `r0..r5` (momento, horas, días, semanas, aguantando ≥6 h, levantándose ≥24 h): `relapseSpriteKey` + `mountSprite`.
- Corrección: los repintados no pedidos (volver a la app, llegada de la comprobación de actualización) borraban lo escrito en el alta y en «Mi hábito»; `render` conserva ahora los campos editados.

## Lecturas en el SOS
- Cada apertura de SOS (también en recaída) intercala 3 lecturas: mente, cuerpo o relato real, y un pasaje (con fe activada) o más contenido sin ella. Salen de `MENTE`, `FE`, salud y voces, abriéndose con los días sin fumar; el mazo `sosRead` evita repetir hasta agotarlo. Función `sosReadings` en `wrapped.js`.

## Diario de ánimo y estrés
- `state.moods[]` ({t, mood 1-5, stress 1-5, urge 0-2, src[], note, ctx, free}); `logMood` (el primero del día cuenta como check-in). Varios registros al día: +15 XP el primero, +5 hasta tres más.
- Hoy → Check-in: caritas que abren la hoja (`openMoodSheet`). Tras «Lo superé» del SOS se ofrece registrar cómo estás (ctx `sos`).
- Progreso → Ánimo: medias de 7 días con tendencia, gráfica de 14 días, franjas del día, fuentes, momentos de estrés alto sin fumar (`calm`) y «Lo que veo» (`E.moodStats`).
- Logros `em3`, `em30`, `es1`, `es10`; pantalla «Estrés sin humo» en el SOS; fichas de mente `m53` y `m54`.
- Recordatorio dentro de la app (sin notificaciones push): tarjeta en Hoy de 9 a 22 h si hace más de 4 h del último registro; «Más tarde» lo aplaza 2 h (`E.moodNudge`).
