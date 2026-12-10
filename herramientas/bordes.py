"""Hace el "borde" de cada pieza de un títere: la misma silueta, un poco más gruesa y de color oscuro.
Se pone DETRÁS de todas las piezas, así solo asoma por el contorno exterior del animal (una línea fina oscura,
como la de los animales del canal de referencia) y nunca en las uniones entre piezas.

Uso: python bordes.py CARPETA_DE_PIEZAS [grosor_px=4] [color=#141C22]
Crea <pieza>-borde.png (con un margen de "grosor" píxeles por cada lado) para cuerpo.png y cada pieza.
"""
import glob
import os
import sys

from PIL import Image, ImageFilter

carpeta = sys.argv[1]
r = int(sys.argv[2]) if len(sys.argv) > 2 else 4
color = sys.argv[3] if len(sys.argv) > 3 else '#141C22'
rgb = tuple(int(color.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))

for f in glob.glob(os.path.join(carpeta, '*.png')):
    if f.endswith(('-negro.png', '-borde.png')):
        continue
    im = Image.open(f).convert('RGBA')
    w, h = im.size
    alfa = Image.new('L', (w + 2 * r, h + 2 * r), 0)
    alfa.paste(im.getchannel('A'), (r, r))
    alfa = alfa.filter(ImageFilter.MaxFilter(2 * r + 1)).filter(ImageFilter.GaussianBlur(0.6))
    borde = Image.new('RGBA', alfa.size, rgb + (0,))
    borde.putalpha(alfa)
    borde.save(f[:-4] + '-borde.png')
    print('borde:', os.path.basename(f))
