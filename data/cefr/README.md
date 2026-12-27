# Lista CEFR de inglés (fuente sin modificar)

`words.csv` es una copia sin cambios de `words.csv` del dataset
[w3nabil/english-cefr-wordlist](https://huggingface.co/datasets/w3nabil/english-cefr-wordlist)
(revisión `e25277c3caf04b938de7b99f191ec86ed92abbcc`, publicada el 7 nov 2026).

- 9.984 palabras con categoría gramatical (`type`) y nivel CEFR (`CEFR`), de A1 a C2.
- Columnas: `word,type,CEFR`.
- Licencia del dataset: **MIT** (según la ficha del dataset en Hugging Face).

## Créditos

El dataset deriva de estas obras; hay que citar a sus autores originales:

1. **CEFR-J Vocabulary Profile (ver. 1.5)** — Tono Laboratory, Tokyo University of Foreign Studies. https://www.cefr-j.org/
2. **Octanove Vocabulary Profile C1/C2 (ver. 1.0)** — Octanove Labs. http://www.octanove.com/
3. **English CEFR Wordlist** (fusión, limpieza y deduplicación) — w3nabil, Hugging Face. https://huggingface.co/datasets/w3nabil/english-cefr-wordlist

## Variantes descartadas

`dropped-variants.json` lista 15 filas de A1–B1 que son duplicados ortográficos de otra
fila con la misma categoría (p. ej. `Mr` / `Mr.`, `e-mail` / `email`, `café` / `cafe`).
No entran en `data/vocab-*.json`; los tests verifican que fuente = vocabulario + descartadas.
