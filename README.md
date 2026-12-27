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

## Vocabulario CEFR (A1–B1)

El camino A1–B1 se alimenta de una lista de vocabulario CEFR con traducción al español.

| Archivo | Contenido |
|---|---|
| [`data/cefr/words.csv`](./data/cefr/words.csv) | Lista fuente completa sin modificar (9.984 palabras, A1–C2) |
| [`data/vocab-a1.json`](./data/vocab-a1.json) | A1: 1.178 palabras en 54 unidades |
| [`data/vocab-a2.json`](./data/vocab-a2.json) | A2: 1.430 palabras en 61 unidades |
| [`data/vocab-b1.json`](./data/vocab-b1.json) | B1: 2.454 palabras en 100 unidades |
| [`js/vocab.js`](./js/vocab.js) | Cargador ES module: `getLevel(level)`, `getUnits(level)` |

Cada entrada: `id` (slug estable `palabra-categoría`, p. ej. `book-verb`), `word`, `pos`, `level`, `es` (traducción breve, español neutro/chileno), `topic`, `topicEs` y `unit`. Las unidades (15–30 palabras) agrupan por tema dentro de cada nivel.

```js
import { getLevel, getUnits } from './js/vocab.js';
const unidades = await getUnits('A1'); // [{ id, title, topic, words: [...] }]
```

**Conteo por nivel** (fuente → app): A1 1.185 → 1.178 · A2 1.434 → 1.430 · B1 2.458 → 2.454. La diferencia son 15 variantes ortográficas duplicadas (`Mr`/`Mr.`, `e-mail`/`email`…) listadas en [`data/cefr/dropped-variants.json`](./data/cefr/dropped-variants.json). B2, C1 y C2 están en la fuente pero aún sin traducir.

**Fuente y licencia:** dataset [w3nabil/english-cefr-wordlist](https://huggingface.co/datasets/w3nabil/english-cefr-wordlist) (licencia MIT), derivado de **CEFR-J Vocabulary Profile v1.5** (Tono Laboratory, Tokyo University of Foreign Studies, https://www.cefr-j.org/) y **Octanove Vocabulary Profile C1/C2 v1.0** (Octanove Labs, http://www.octanove.com/). Las traducciones al español son propias de HablaYa. Más detalles en [`data/cefr/README.md`](./data/cefr/README.md).

### Tests

```bash
npm test   # node --test: conteos vs. fuente, ids únicos, campos obligatorios, unidades
```

## Desarrollo local

```bash
npm start
```

Luego abre `http://127.0.0.1:4173` en tu navegador.
