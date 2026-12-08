"""Quita el fondo verde (#00FF00) de un dibujo y lo guarda como PNG transparente.

Uso: python recortar.py ENTRADA.jpg SALIDA.png
Tambien quita el tinte verde que queda en los bordes y recorta el espacio vacio.
"""
import sys
import numpy as np
from PIL import Image

entrada, salida = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(entrada).convert("RGB")).astype(np.float32)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
# Cuanto "mas verde que el resto" es cada pixel: fondo puro ~255, animal ~0.
verdor = g - np.maximum(r, b)
alfa = np.clip(1 - (verdor - 40) / (150 - 40), 0, 1)
# Quitar el tinte verde de los bordes: el verde no puede superar al mayor de rojo y azul.
g2 = np.minimum(g, np.maximum(r, b))
rgba = np.dstack([r, g2, b, alfa * 255]).clip(0, 255).astype(np.uint8)
img = Image.fromarray(rgba, "RGBA")
img = img.crop(img.getbbox())
img.save(salida)
print(salida, img.size)
