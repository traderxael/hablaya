# HablaYa — Aprende inglés en tu móvil 🎧

Aplicación web progresiva (**PWA**) mobile-first para aprender inglés desde español, inspirada en la gamificación de **Duolingo** y el aprendizaje asistido por **IA** (**Explica mi respuesta** y **Roleplay interactivo**).

## Características principales

- **Camino visual de nodos** (A1–B1): 6 lecciones progresivas con estado actual, completado y mejor precisión.
- **5 corazones suaves**: pierdes 1 al fallar en un ejercicio y puedes recargar gratis haciendo una práctica rápida de repaso o esperando recarga automática (sin bloquearte).
- **Explica mi respuesta (IA)**: botón en cada respuesta para entender *por qué* acertaste o fallaste, con consejo práctico.
- **Roleplay con IA**: conversaciones dinámicas en escenarios reales (*Cafetería en NY*, *Check-in aeropuerto*, *Reunión de trabajo*) con audio normal/lento y feedback inmediato en español.
- **4 tipos de ejercicios**: opción múltiple, escucha y elige, construir oraciones y emparejar pares.
- **Tarjetas inteligentes (SM-2)**: 36 tarjetas con IPA, pronunciación aproximada en español, ejemplos, filtros y creación de tarjetas personales.
- **Entrenador de voz**: reconocimiento de voz en navegadores compatibles y autoevaluación en voz alta en los demás.
- **Progreso, logros y modo oscuro**: persistencia local en `localStorage`, gráfico semanal de XP y 6 logros.
- **PWA instalable**: funciona offline e incluye botón **Instalar app** dentro de la interfaz (prompt nativo en Android/Chrome y guía paso a paso para iPhone/Safari).

## Instalar en tu celular

1. Abre la URL desplegada en Vercel desde tu celular.
2. Pulsa el botón **Instalar app** en Inicio o Ajustes:
   - **Android (Chrome / Edge)**: acepta *Instalar* para añadirla a tu pantalla de inicio.
   - **iPhone (Safari)**: toca *Compartir* → *Añadir a pantalla de inicio*.

## Activar Gemini IA real en Vercel (opcional)

Por defecto el endpoint [`api/tutor.js`](./api/tutor.js) y [`js/tutor.js`](./js/tutor.js) funcionan en **modo híbrido**:
- **Con `GEMINI_API_KEY` configurada en Vercel**: las funciones *Explica mi respuesta* y *Roleplay con IA* usan Gemini desde el servidor (tu clave nunca se expone en el navegador).
- **Sin `GEMINI_API_KEY` o sin conexión**: usa automáticamente un tutor local inteligente para que la app siempre funcione.

Para activarlo en Vercel:
1. Ve a **Project → Settings → Environment Variables**.
2. Agrega `GEMINI_API_KEY` (obtenida en Google AI Studio).
3. Opcional: `GEMINI_MODEL` (por defecto `gemini-2.5-flash`).
4. Vuelve a desplegar el proyecto.

## Desarrollo local

```bash
npm start
```

Luego abre `http://127.0.0.1:4173` en tu navegador.
