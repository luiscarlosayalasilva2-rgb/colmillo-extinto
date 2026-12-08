"""Recorta automáticamente un cuadrúpedo (dibujo de perfil mirando a la derecha) en piezas rígidas.

Uso: python piezas_auto.py DIBUJO.png CARPETA_SALIDA [altura_corte=0.66] [oscuro=0.78]
- Patas lejanas: zonas OSCURAS que tocan el suelo (en estos dibujos las patas del otro lado son más oscuras).
- Patas cercanas: lo que queda por debajo de la altura de corte (rodilla) y toca el suelo; la de la izquierda es la trasera.
- Cada pata cercana lleva una "tapa" redonda en la articulación para tapar la unión al girar.
Salida: cuerpo.png + una PNG por pata + piezas.json (cajas, pivotes, pies) + revision.jpg.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ruta, salida = sys.argv[1], sys.argv[2]
corte_rel = float(sys.argv[3]) if len(sys.argv) > 3 else 0.66
oscuro_rel = float(sys.argv[4]) if len(sys.argv) > 4 else 0.78
x_min = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0   # ignorar todo lo que esté a la izquierda (cola)
os.makedirs(salida, exist_ok=True)
img = Image.open(ruta).convert("RGBA")
arr = np.asarray(img).astype(np.int32)
H, W = arr.shape[:2]
alfa = arr[..., 3] > 128
lum = arr[..., 0] * 0.3 + arr[..., 1] * 0.59 + arr[..., 2] * 0.11
ys, xs = np.where(alfa)
suelo, techo = ys.max(), ys.min()
mediana = np.median(lum[alfa])
y_corte = int(techo + (suelo - techo) * corte_rel)


def componentes(mask, min_area):
    lab, n = ndimage.label(mask)
    out = []
    for i in range(1, n + 1):
        c = lab == i
        a = c.sum()
        cy, cx = np.where(c)
        if a >= min_area and cy.max() >= suelo - 30:
            out.append(c)
    return out


# Modo "rodilla": solo se corta por debajo de la rodilla (ahí únicamente hay patas).
abajo = np.zeros_like(alfa); abajo[y_corte:, :] = True
patas = sorted([c for c in componentes(alfa & abajo, 1200) if np.where(c)[1].mean() > x_min * W], key=lambda c: -c.sum())[:4]
lum_abajo = np.median(lum[alfa & abajo])
info_p = [(c, np.median(lum[c]) < lum_abajo * oscuro_rel, np.where(c)[1].mean()) for c in patas]
lej = sorted([i for i in info_p if i[1]], key=lambda i: i[2])
cer = sorted([i for i in info_p if not i[1]], key=lambda i: i[2])
if len(lej) == 0 and len(info_p) == 4:   # sin diferencia de color: las dos más oscuras son las lejanas
    por_luz = sorted(info_p, key=lambda i: np.median(lum[i[0]]))
    lej = sorted(por_luz[:2], key=lambda i: i[2]); cer = sorted(por_luz[2:], key=lambda i: i[2])
nombres = []
if len(lej) == 1: nombres.append((lej[0][0], "delantera-lejos" if lej[0][2] > W / 2 else "trasera-lejos", True))
elif len(lej) >= 2: nombres += [(lej[0][0], "trasera-lejos", True), (lej[-1][0], "delantera-lejos", True)]
if len(cer) == 1: nombres.append((cer[0][0], "delantera-cerca" if cer[0][2] > W / 2 else "trasera-cerca", False))
elif len(cer) >= 2: nombres += [(cer[0][0], "trasera-cerca", False), (cer[-1][0], "delantera-cerca", False)]

piezas = []
cuerpo = alfa.copy()


def guardar(nombre, mask):
    a = (arr[..., 3] * mask).astype(np.uint8)
    yy, xx = np.where(mask)
    x0, y0, x1, y1 = xx.min(), yy.min(), xx.max() + 1, yy.max() + 1
    pieza = np.dstack([arr[..., :3].astype(np.uint8), a])
    Image.fromarray(pieza[y0:y1, x0:x1], "RGBA").save(os.path.join(salida, nombre + ".png"))
    return [int(x0), int(y0), int(x1), int(y1)]


def pie_de(mask):
    yy, xx = np.where(mask)
    fila = yy.max() - 12
    return [float(xx[yy >= fila].mean()), float(yy.max() - 14)]


for c, nombre, atras in nombres:
    yy, xx = np.where(c)
    fila = xx[yy <= y_corte + 4]
    cx = float(fila.mean()); ancho = fila.max() - fila.min()
    r = min(48, max(16, ancho * 0.55))
    piv = [cx, float(y_corte + 6)]
    tapa = Image.new("L", (W, H), 0)
    ImageDraw.Draw(tapa).ellipse([cx - r, y_corte + 6 - r, cx + r, y_corte + 6 + r], fill=255)
    color_ok = (lum < lum_abajo * oscuro_rel) if atras else (lum >= lum_abajo * oscuro_rel * 0.9)
    con_tapa = c | ((np.asarray(tapa) > 0) & alfa & color_ok)
    caja = guardar(nombre, con_tapa)
    cuerpo &= ~c
    piezas.append({"id": nombre, "caja": caja, "pivote": piv, "pie": pie_de(c), "atras": atras})

cuerpo_rgba = np.dstack([arr[..., :3].astype(np.uint8), (arr[..., 3] * cuerpo).astype(np.uint8)])
Image.fromarray(cuerpo_rgba, "RGBA").save(os.path.join(salida, "cuerpo.png"))
json.dump({"ancho": W, "alto": H, "suelo": int(suelo), "corte": y_corte, "piezas": piezas},
          open(os.path.join(salida, "piezas.json"), "w"), indent=1)

# Revisión: cuerpo en gris + cada pieza coloreada, con pivotes.
rev = Image.new("RGB", (W, H), (20, 50, 60))
base = Image.fromarray(cuerpo_rgba, "RGBA"); rev.paste(base, (0, 0), base)
colores = [(255, 80, 80), (80, 200, 255), (255, 210, 60), (120, 255, 120)]
d = ImageDraw.Draw(rev)
for p, col in zip(piezas, colores):
    im = Image.open(os.path.join(salida, p["id"] + ".png")).convert("RGBA")
    tinte = Image.new("RGBA", im.size, col + (110,))
    im2 = Image.alpha_composite(im, Image.composite(tinte, Image.new("RGBA", im.size), im.split()[3]))
    rev.paste(im2, (p["caja"][0], p["caja"][1]), im2)
    x, y = p["pivote"]; d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=col, outline="white")
    x, y = p["pie"]; d.rectangle([x - 5, y - 5, x + 5, y + 5], fill=col)
d.line([(0, y_corte), (W, y_corte)], fill=(255, 255, 255), width=1)
rev.save(os.path.join(salida, "revision.jpg"), quality=88)
print(os.path.basename(ruta), "->", [p["id"] for p in piezas], "corte", y_corte)
