"""Convierte un dibujo de animal en formas vectoriales ENTERAS (con patas), para animarlo con esqueleto en Blender.
  - "silueta": el cuerpo con la cabeza, la cola y las patas del lado cercano, en UNA sola forma (sin cortes).
  - "lejos": cada pata del lado lejano, aparte (van detrás del cuerpo y se mueven solas).
  - "manchas": parches de tono (sombra, claro, oscuro) encima de la silueta.
El dibujo solo da las proporciones y los colores; en el video no queda ninguna imagen.

Uso: python vectorizar_entero.py CONFIG.json SALIDA.json
CONFIG: dibujo, lejos (lista de {id, poligono, umbral}), cortes [oscuro, sombra, claro], paso, area_min, area_min_sombra
"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

cfg = json.load(open(sys.argv[1], encoding='utf-8'))
img = Image.open(cfg['dibujo']).convert('RGBA')
W, H = img.size
arr = np.asarray(img).astype(np.float32)
alfa = arr[..., 3] > 128
lum = arr[..., 0] * 0.3 + arr[..., 1] * 0.59 + arr[..., 2] * 0.11


def poligono(puntos):
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).polygon([tuple(p) for p in puntos], fill=255)
    return np.asarray(m) > 0


def mayor(m):
    etq, n = ndimage.label(m)
    if n == 0:
        return m
    tam = ndimage.sum(m, etq, range(1, n + 1))
    return etq == (1 + int(np.argmax(tam)))


def color_medio(m):
    return '#%02X%02X%02X' % tuple(int(v) for v in np.median(arr[..., :3][m], axis=0))


def trazar(m, suav=3, paso=None):
    """Contorno exterior ordenado y suavizado de una mancha."""
    m = np.pad(m, 1)
    borde = m & ~ndimage.binary_erosion(m)
    ys, xs = np.nonzero(borde)
    if len(xs) < 12:
        return None
    resto = set(zip(xs.tolist(), ys.tolist()))
    actual = min(resto)
    orden = [actual]
    resto.discard(actual)
    vec = [(-1, 0), (-1, -1), (0, -1), (1, -1), (1, 0), (1, 1), (0, 1), (-1, 1)]
    while resto:
        x, y = actual
        sig = next(((x + dx, y + dy) for dx, dy in vec if (x + dx, y + dy) in resto), None)
        if sig is None:
            r = np.array(list(resto))
            d = (r[:, 0] - x) ** 2 + (r[:, 1] - y) ** 2
            if d.min() > 50:
                break
            sig = tuple(int(v) for v in r[int(np.argmin(d))])
        orden.append(sig)
        resto.discard(sig)
        actual = sig
    p = np.array(orden, dtype=np.float64) - 1
    if len(p) < 12:
        return None
    p = np.stack([ndimage.gaussian_filter1d(p[:, 0], suav, mode='wrap'), ndimage.gaussian_filter1d(p[:, 1], suav, mode='wrap')], 1)
    largo = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    nuevos = np.arange(0, largo[-1], paso or cfg.get('paso', 7))
    p = np.stack([np.interp(nuevos, largo, p[:, 0]), np.interp(nuevos, largo, p[:, 1])], 1)
    return [[round(float(a), 1), round(float(b), 1)] for a, b in p]


# Patas lejanas: zona oscura dentro de su polígono.
lejos, quitar = [], np.zeros((H, W), bool)
yy = np.arange(H)[:, None] * np.ones((1, W))
for L in cfg['lejos']:
    m = poligono(L['poligono']) & alfa & (lum < L.get('umbral', 135))
    m = ndimage.binary_closing(ndimage.binary_opening(m, iterations=2), iterations=4)
    m = ndimage.binary_fill_holes(mayor(m))
    # Al cuerpo solo se le quita la parte de la pata que queda DEBAJO de "corte" (lo que asoma bajo la panza):
    # la parte de arriba sigue siendo cuerpo (sin muesca ni línea). La pata entera queda detrás, tapada arriba.
    corte = L.get('corte', 0)
    quitar |= m & (yy > corte)
    lejos.append({'id': L['id'], 'puntos': trazar(m), 'color': color_medio(m), 'corte': corte})

silueta = alfa & ~quitar
silueta = ndimage.binary_fill_holes(mayor(ndimage.binary_opening(silueta, iterations=2)))

grupo = np.digitize(lum, cfg['cortes'])     # 0 oscuro, 1 sombra, 2 base, 3 claro
manchas = []
for g, tono, amin in [(1, 'sombra', cfg.get('area_min_sombra', 2500)), (3, 'claro', cfg.get('area_min', 250)),
                      (0, 'oscuro', cfg.get('area_min', 250))]:
    mg = silueta & (grupo == g)
    mg = ndimage.binary_opening(mg, iterations=2 if tono == 'sombra' else 1)
    mg = ndimage.binary_closing(mg, iterations=4 if tono == 'sombra' else 2) & silueta
    etq, n = ndimage.label(mg)
    for i in range(1, n + 1):
        c = etq == i
        if c.sum() < amin:
            continue
        t = trazar(c, suav=2, paso=5)
        if t:
            manchas.append({'tono': tono, 'color': color_medio(c), 'puntos': t, 'area': int(c.sum())})

res = {'ancho': W, 'alto': H, 'silueta': trazar(silueta), 'lejos': lejos, 'manchas': manchas,
       'colores': {'base': color_medio(silueta & (grupo == 2)), 'sombra': color_medio(silueta & (grupo == 1)),
                   'claro': color_medio(silueta & (grupo == 3)), 'oscuro': color_medio(silueta & (grupo == 0))}}
json.dump(res, open(sys.argv[2], 'w', encoding='utf-8'))

# Vista de control
vista = Image.new('RGB', (W, H), '#4a6070')
d = ImageDraw.Draw(vista)
for L in lejos:
    d.polygon([tuple(p) for p in L['puntos']], fill=L['color'])
d.polygon([tuple(p) for p in res['silueta']], fill=res['colores']['base'], outline='#141C22')
for m in manchas:
    d.polygon([tuple(p) for p in m['puntos']], fill=m['color'])
vista.save(sys.argv[2].replace('.json', '-vista.png'))
print('silueta', len(res['silueta']), 'puntos | lejos', [len(L['puntos']) for L in lejos], '| manchas', len(manchas), res['colores'])
