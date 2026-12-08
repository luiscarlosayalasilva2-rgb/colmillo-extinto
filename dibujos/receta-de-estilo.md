# Receta para crear los dibujos del canal

El dibujo oficial que marca el estilo es `oficiales/smilodon-caminando.png` (elegido el 6 de diciembre de 2026).

## Cómo se genera cada dibujo

1. **Programa:** G-Labs Studio, modelo **Nano Banana Pro** (`flow/nano_banana_pro`), formato 16:9.
2. **Referencia:** pasar `oficiales/smilodon-caminando-original-verde.jpg` como imagen de referencia, para que todos los animales tengan el mismo estilo.
3. **Texto:** usar la plantilla de abajo, cambiando solo la parte del animal.
4. **Recortar:** `python herramientas\recortar.py ENTRADA.jpg SALIDA.png` (quita el verde y su tinte en los bordes).
5. **Guardar:** el elegido en `oficiales/` con un nombre claro (`animal-pose.png`); los demás en `pruebas/`.

## Plantilla del texto (en inglés, que funciona mejor)

> Flat 2D vector illustration for an animated educational documentary, same art style as the reference image. A single **[ANIMAL, POSE Y VISTA]**. Scientifically accurate anatomy, very important: **[RASGOS CLAVE NUMERADOS]**. Style: clean flat vector art with NO outlines, simple shapes, two-tone cel shading (one base color and one darker shadow tone per area), a few small soft highlights, no texture, no gradients on the animal, like a modern motion-graphics explainer. The entire animal visible with empty space around it. Background: perfectly flat solid chroma-key green (#00FF00) filling the whole image, no ground, no cast shadow, no scenery, no text, no watermark.

## Lo que aprendimos

- Hay que pedir los rasgos anatómicos **con números y con exageración** ("ENORMOUS", "extremely massive"). Si no, la IA dibuja un animal genérico (el primer intento parecía un puma).
- Fondo **verde**, no blanco: con blanco queda un borde claro al recortar.
- Pedir **2 opciones** por dibujo y elegir.

- Se generan por lotes de 8 imágenes (4 dibujos × 2 opciones) con `herramientas\lote_dibujos.py`; los lotes están en `lotes/`.
- La herramienta pasa el dientes de sable oficial como referencia de estilo. Funciona: todo el video 1 quedó con un estilo coherente.
- Para animales de pie hay que pedir "FULLY UPRIGHT, body completely VERTICAL"; si no, salen medio inclinados.
- El filtro de Google a veces bloquea por error escenas de presas caídas ("PUBLIC_ERROR_SEXUAL"). Se repite y listo.

## Estado del video 1 (6 de diciembre de 2026): 21 de 21 dibujos hechos

Todos están en `oficiales/`. La hoja `todos-los-dibujos-video-01.jpg` los muestra juntos.
Pendientes menores: el dientes de sable "acechando" no está realmente agachado, y la perforación del cráneo puede necesitar un refuerzo hecho con código.

## Lista original de dibujos del video 1

| Dibujo | Rasgos clave a pedir |
|---|---|
| Dientes de sable atacando / agachado | Las mismas proporciones del oficial |
| Doedicurus (gliptodonte) | Caparazón de placas de hueso en una sola pieza, cola con maza y púas al final, unos 1.500 kg |
| Mamut colombino adulto y cría | Colmillos curvos largos, poco pelo (vivía en zonas templadas), unos 4 m de alto |
| Megaterio en 4 patas y de pie | Perezoso gigante del tamaño de un elefante, garras largas, cola gruesa para apoyarse |
| Oso Arctotherium de pie | Cara corta, patas largas, 3,4 m de pie |
| Lobo terrible | Más robusto que un lobo actual, cabeza ancha |
| Silueta de persona | Para comparar tamaños |
