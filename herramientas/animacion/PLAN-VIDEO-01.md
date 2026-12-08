# Plan de producción del video 1 (motion graphics con títeres de piezas)

Video: "Los únicos animales que hacían huir al dientes de sable". Voz: `Descargas\Generated Audio December 06, 2026 - 10_28PM.wav` (11:12).
Guion con lo que se ve entre [corchetes]: `guion-01-dientes-de-sable.md`.

## Técnica elegida por el usuario (7-dic-2026)
- Animales = dibujos de la IA (dibujos/oficiales) recortados en PIEZAS RÍGIDAS (cuerpo + patas) que giran en sus articulaciones.
  Nada se deforma. Contorno fino (silueta negra desplazada en 8 direcciones). El usuario rechazó: dibujar en código (se veía
  "cuadrado/redondo") y deformar con malla (deformaba los pies).
- Todo lo demás en código y siempre en movimiento (fondos vivos, subtítulos palabra por palabra, gráficos).
- Tomas reales: solo con licencia libre (Wikimedia, Pexels, Pixabay, NOAA), con crédito, cada una < 5 s en pantalla.

## Piezas de código (src/lib)
- `base.tsx`: `cuando(frase)` (segundo exacto en la voz), `en(inicio, segundo, accion)`, `subtitulos(view, inicio, fin)` automáticos
  con palabra clave naranja/roja. Tiempos en `src/datos/palabras.json` (palabras del guion alineadas al audio).
- `fondos.tsx`: Pampa, PrimerPlano (pasto + polvo), FondoAzul, FondoCafe.
- `graficos.tsx`: tarjetas, numeroGrande, barras, piramide, contador, lista (tachar), circuloMano, documento (sello),
  balanza, hud, Persona, Logo, MapaAmerica, cajaComentario, pantallaFinal.
- `titerePiezas.tsx`: TiterePiezas (marcha de felino, pies que no patinan, respiración, contorno).
- Descartados: `titereVector.tsx`, `personajes/smilodon.tsx` (dibujo en código), `cuadrupedo` (no se escribió).

## Secciones (segundos de la voz)
| # | Sección | Inicio | Estado |
|---|---|---|---|
| 1 | Gancho | 0 | HECHO (salida/s01.mp4) |
| 2 | Lo que pensabas + mordida | 37.72 | HECHO |
| 3 | Gliptodonte | 129.58 | HECHO |
| 4 | Mamut | 201.68 | HECHO |
| 5 | Perezoso | 276.94 | HECHO |
| 6 | Oso | 368.74 | HECHO |
| 7 | Otro dientes de sable (cráneos) | 445.20 | HECHO |
| 8 | ¿Y si fueras tú? | 495.74 | HECHO |
| 9 | No es tan simple | 559.04 | HECHO |
| 10 | El que más daño le hizo | 599.52 | HECHO |
| 11 | Cierre | 642.26 | HECHO |
| 12 | Despedida | 661.08 | HECHO (fin de la voz 672.24; +10 s de pantalla final) |

Contorno: copias negras ya hechas (`*-negro.png` en public) en vez del filtro brightness(0), que era lento.
Revisión rápida: `python revisar.py salida/sNN.mp4 salida/sNN-revision.jpg 2 7 12 ...`.

Cada sección es una escena `src/scenes/s01.tsx`… y un proyecto `src/proyectos/s01.ts`; se crea con
`npx tsx render.ts s01 ./src/proyectos/s01.ts` y al final se unen con ffmpeg + la voz completa.

## Producción
- `bash producir.sh 03 04 ...`: crea las secciones una tras otra y deja cada una con su voz en `videos/video-01-seccion-NN.mp4`.
- `bash unir.sh`: une las 12 (cada una recortada a su duración exacta, porque el render sale ~0,07 s más largo) y pone la voz
  completa → `videos/video-01-completo.mp4`.
- Fotos reales: `public/reales` (créditos en `public/reales/CREDITOS.md`, también al final del guion).
