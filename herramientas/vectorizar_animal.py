"""Convierte un dibujo de animal (PNG con fondo transparente) en FORMAS VECTORIALES lisas, al estilo de los
motion graphics del canal de referencia: silueta + 2 o 3 tonos planos. Las patas NO se copian del dibujo:
se dibujan después con código (con rodillas que se doblan). El dibujo solo se usa como guía de proporciones.

Uso: python vectorizar_animal.py CONFIG.json SALIDA.json
CONFIG.json:
  dibujo      ruta del PNG
  vientre     puntos [x, y] de la línea por debajo de la cual se borra (ahí van las patas de código)
  cuello      [[x1, y1], [x2, y2]]: línea que separa la cabeza (lo que queda a la derecha va en "cabeza")
  cola        polígono de la cola del dibujo (se borra: la cola se hace con código)
  tonos       número de tonos (3 = claro, medio, oscuro)
Salida: puntos (en píxeles del dibujo) de la silueta y de cada mancha de color, separados en cuerpo y cabeza.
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


def poligono_mascara(puntos):
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).polygon([tuple(p) for p in puntos], fill=255)
    return np.asarray(m) > 0


# 1) Silueta sin patas ni cola: se borra todo lo que queda bajo la línea del vientre.
bajo = poligono_mascara(cfg['vientre'] + [[W, H], [0, H]])
silueta = alfa & ~bajo & ~poligono_mascara(cfg['cola'])
silueta = ndimage.binary_opening(silueta, iterations=2)
etq, n = ndimage.label(silueta)
tam = ndimage.sum(silueta, etq, range(1, n + 1))
silueta = etq == (1 + int(np.argmax(tam)))
silueta = ndimage.binary_fill_holes(silueta)

# 2) Cabeza: lo que está a la derecha de la línea del cuello.
(x1, y1), (x2, y2) = cfg['cuello']
yy, xx = np.mgrid[0:H, 0:W]
lado = (x2 - x1) * (yy - y1) - (y2 - y1) * (xx - x1)
largo_cuello = max(1.0, ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5)
cabeza = silueta & (lado < 0)
# el cuerpo sigue un poco por debajo de la cabeza ("solape"): al girar la cabeza no se abre ningún hueco
cuerpo = silueta & (lado >= -cfg.get('solape', 0) * largo_cuello)

# 3) Tonos: se agrupan los colores del dibujo por brillo en "tonos" grupos.
lum = arr[..., 0] * 0.3 + arr[..., 1] * 0.59 + arr[..., 2] * 0.11
valores = lum[silueta]
cortes = np.percentile(valores, np.linspace(0, 100, cfg.get('tonos', 3) + 1)[1:-1])
cortes = cfg.get('cortes', list(cortes))
grupo = np.digitize(lum, cortes)          # 0 = oscuro ... tonos-1 = claro


def color_medio(m):
    return '#%02X%02X%02X' % tuple(int(v) for v in np.median(arr[..., :3][m], axis=0))


def trazar(m):
    """Contorno ordenado de una mancha (borde exterior), suavizado y con un punto cada ~6 px."""
    m = np.pad(m, 1)
    borde = m & ~ndimage.binary_erosion(m)
    ys, xs = np.nonzero(borde)
    if len(xs) < 12:
        return None
    # seguimiento del borde (vecino más cercano no visitado)
    pts = list(zip(xs.tolist(), ys.tolist()))
    resto = set(pts)
    actual = min(pts)
    orden = [actual]
    resto.discard(actual)
    vec = [(-1, 0), (-1, -1), (0, -1), (1, -1), (1, 0), (1, 1), (0, 1), (-1, 1)]
    while resto:
        x, y = actual
        sig = next(((x + dx, y + dy) for dx, dy in vec if (x + dx, y + dy) in resto), None)
        if sig is None:
            # salto al punto más cercano (bordes de 2 px de ancho)
            r = np.array(list(resto))
            d = (r[:, 0] - x) ** 2 + (r[:, 1] - y) ** 2
            if d.min() > 50:
                break
            sig = tuple(r[int(np.argmin(d))])
        orden.append(sig)
        resto.discard(sig)
        actual = sig
    p = np.array(orden, dtype=np.float64) - 1
    if len(p) < 12:
        return None
    # suavizado (la forma sale lisa, sin escalones de píxel) y menos puntos
    p = np.stack([ndimage.gaussian_filter1d(p[:, 0], 3, mode='wrap'), ndimage.gaussian_filter1d(p[:, 1], 3, mode='wrap')], 1)
    largo = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    paso = cfg.get('paso', 6)
    nuevos = np.arange(0, largo[-1], paso)
    p = np.stack([np.interp(nuevos, largo, p[:, 0]), np.interp(nuevos, largo, p[:, 1])], 1)
    return [[round(float(a), 1), round(float(b), 1)] for a, b in p]


def parte(m):
    base = cfg.get('tonos', 3) - 2
    out = {'silueta': trazar(m), 'color': color_medio(m & (grupo == base)) if (m & (grupo == base)).any() else color_medio(m), 'manchas': []}
    t = cfg.get('tonos', 3)
    grupos = [(0, 'oscuro', cfg.get('area_min', 250)), (t - 1, 'claro', cfg.get('area_min', 250))]
    if t >= 4:  # tono de sombra (da volumen): solo manchas grandes
        grupos.insert(0, (1, 'sombra', cfg.get('area_min_sombra', 2500)))
    for g, nombre, amin in grupos:
        mg = ndimage.binary_opening(m & (grupo == g), iterations=2 if nombre == 'sombra' else 1)
        mg = ndimage.binary_closing(mg, iterations=4 if nombre == 'sombra' else 2)
        etq, n = ndimage.label(mg)
        for i in range(1, n + 1):
            c = etq == i
            if c.sum() < amin:
                continue
            t = trazar(c)
            if t:
                out['manchas'].append({'tono': nombre, 'color': color_medio(c), 'puntos': t, 'area': int(c.sum())})
    orden = {'sombra': 0, 'claro': 1, 'oscuro': 2}   # se dibujan en este orden (lo oscuro, como ojos y nariz, arriba)
    out['manchas'].sort(key=lambda s: (orden[s['tono']], -s['area']))
    return out


res = {'ancho': W, 'alto': H, 'cuerpo': parte(cuerpo), 'cabeza': parte(cabeza),
       'colores': {'medio': color_medio(silueta & (grupo == cfg.get('tonos', 3) - 2)), 'oscuro': color_medio(silueta & (grupo == 0)),
                   'claro': color_medio(silueta & (grupo == cfg.get('tonos', 3) - 1))}}
json.dump(res, open(sys.argv[2], 'w', encoding='utf-8'))
print('cuerpo:', len(res['cuerpo']['silueta']), 'puntos,', len(res['cuerpo']['manchas']), 'manchas | cabeza:',
      len(res['cabeza']['silueta']), 'puntos,', len(res['cabeza']['manchas']), 'manchas | colores', res['colores'])
