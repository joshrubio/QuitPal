# QuitPal — dejar de fumar, con logros

App gamificada para dejar de fumar, centrada en las primeras horas, días y semanas (las más difíciles). Funciona sin cuenta ni servidor: los datos viven solo en tu móvil.

## Qué hace

- **Contadores** de horas, cigarrillos evitados y dinero ahorrado, configurables según tu hábito (cigarrillos/día, cajetilla, precio, años fumando).
- **Hitos de salud** basados en datos de la OMS, CDC, ACS y AHA (20 min, 8 h, 12 h, 24 h, 48 h, 72 h, semana 1, 3 semanas, 66 días…), con notificaciones cuando se cumplen. Mucha densidad en el primer día y la primera semana.
- **Mapa del deseo**: modelo orientativo del deseo físico y psicológico, con la zona de caída (días 7–21) marcada.
- **Personaje 3D low-poly** que evoluciona en 7 dimensiones: energía, respiración y movimiento, piel, cuerpo, calma mental, concentración y orden.
- **Logros y XP**: hitos, antojos vencidos, constancia, ahorro, evolución del personaje, metas. XP doble durante los primeros 21 días. Una recaída no borra XP, logros ni tu mejor racha.
- **Modo recaída**: si fumas, QuitPal no te suelta. Anota cada cigarro sin juicio, ve el balance real (dinero, tiempo, vida), un contador y los hitos de salud desde tu último cigarro, lo que lograste en tu última racha y un camino de vuelta por escalones (pausa de 10 min, menos de la mitad, 12 h, 24 h). Puedes durar minutos o semanas y retomar el contador desde tu último cigarro, sin perder ni un minuto.
- **Botón SOS** para antojos: cuenta atrás de 10 min, respiración guiada, tus razones y consejos por fase.
- **Misiones diarias** y check-in de ánimo.
- **Progreso**: autoevaluación de respiración, sueño, energía y olfato/gusto frente a tu punto de partida.
- **Dinero**: saldo disponible, proyecciones (1 mes a 10 años), metas de compra con fecha estimada, cuentas adelantadas y **retrospectiva** de lo perdido fumando frente a lo ganado libre en cualquier periodo.

Los datos de salud son orientativos y la app no sustituye el consejo médico.

## Instalar en el móvil (Android)

1. Abre en el móvil: `https://github.com/joshrubio/QuitPal/releases/latest/download/QuitPal.apk`
2. Permite instalar apps desde el navegador cuando Android lo pida.
3. Cada `git push` a `main` compila un APK nuevo y reemplaza el de esa URL. La app te avisa en Inicio cuando hay una versión nueva; basta descargarla e instalarla encima (se conservan tus datos).

## Desarrollo

```powershell
npm install
npm test          # tests del motor (hitos, XP, dinero, retrospectiva…)
npm run serve     # http://localhost:5173 (se apaga solo tras 30 min sin uso)
```

La app es HTML/CSS/JS plano en `www/` (sin bundler), empaquetada con [Capacitor](https://capacitorjs.com).

| Ruta | Contenido |
| --- | --- |
| `www/js/data.js` | Hitos de salud, fases, logros, dimensiones del personaje, misiones |
| `www/js/engine.js` | Cálculos puros (tiempo, dinero, XP, retrospectiva) |
| `www/js/relapse.js` | Modo recaída: resumen, mensajes por etapa, escalones de vuelta y SOS de recaída |
| `www/js/avatar.js` | Avatar pixel art: un sprite por semana del primer año (`www/img/avatar/wNN.png`) |
| `www/js/app.js` | Interfaz |
| `.github/workflows/android.yml` | Compila y publica el APK en cada push |

## Compilación en GitHub Actions

El workflow `Build APK` ejecuta los tests, compila el APK firmado y lo publica en el release `latest` como `QuitPal.apk`. Secretos necesarios en el repo (Settings → Secrets → Actions):

- `KEYSTORE_BASE64`: el `.jks` en base64
- `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`

La clave de firma debe ser siempre la misma: si cambia, Android no deja instalar la nueva versión encima de la anterior. Guarda una copia de `keystore/aire.jks` (no se sube a Git).

## Licencias

Código propio. three.js (MIT) en `www/vendor/`.
