"""Recorta un dibujo en piezas rígidas para animarlo como títere de cartón (sin deformar nada).

Uso: python recortar_piezas.py PIEZAS.json CARPETA_SALIDA
PIEZAS.json describe el dibujo y cada pieza:
  - "poligono": contorno de la pieza en coordenadas del dibujo
  - "color_oscuro": true para tomar solo los píxeles oscuros dentro de la caja (patas del lado lejano)
  - "pivote": la articulación sobre la que gira; se agrega una "tapa" redonda de radio "tapa" para tapar la unión
Salida: una PNG por pieza (recortada a su caja) + el cuerpo sin esas piezas + piezas.json con posiciones y pivotes.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

cfg = json.load(open(sys.argv[1], encoding="utf-8"))
salida = sys.argv[2]
os.makedirs(salida, exist_ok=True)
img = Image.open(cfg["dibujo"]).convert("RGBA")
W, H = img.size
arr = np.asarray(img).astype(np.int32)
lum = (arr[..., 0] * 0.3 + arr[..., 1] * 0.59 + arr[..., 2] * 0.11)

cuerpo_alfa = arr[..., 3].copy()
info = {"ancho": W, "alto": H, "piezas": []}
for p in cfg["piezas"]:
    m = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(m)
    d.polygon([tuple(v) for v in p["poligono"]], fill=255)
    mask = np.asarray(m) > 0
    if p.get("color_oscuro"):
        mask &= lum < p.get("umbral", 140)
        # cerrar huecos pequeños (manchas claras dentro de la pata)
        mm = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
        mask = (np.asarray(mm) > 0) & (np.asarray(m) > 0)
    quitar = mask.copy()
    if "quitar_poligono" in p:  # al cuerpo solo se le quita esta parte; el resto queda debajo de la pieza (sin huecos al girar)
        q = Image.new("L", (W, H), 0)
        ImageDraw.Draw(q).polygon([tuple(v) for v in p["quitar_poligono"]], fill=255)
        quitar = mask & (np.asarray(q) > 0)
    if "tapa" in p:   # la tapa redonda en la articulación queda en la pieza y TAMBIÉN en el cuerpo
        t = Image.new("L", (W, H), 0)
        cx, cy = p["pivote"]; r = p["tapa"]
        ImageDraw.Draw(t).ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
        mask |= (np.asarray(t) > 0) & (arr[..., 3] > 0)
    a = (arr[..., 3] * mask).astype(np.uint8)
    pieza = np.dstack([arr[..., :3].astype(np.uint8), a])
    ys, xs = np.where(a > 0)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    Image.fromarray(pieza[y0:y1, x0:x1], "RGBA").save(os.path.join(salida, p["id"] + ".png"))
    if p.get("quitar_del_cuerpo", True):
        cuerpo_alfa[quitar] = 0
    info["piezas"].append({"id": p["id"], "caja": [int(x0), int(y0), int(x1), int(y1)], "pivote": p["pivote"]})

cuerpo = np.dstack([arr[..., :3].astype(np.uint8), cuerpo_alfa.clip(0, 255).astype(np.uint8)])
Image.fromarray(cuerpo, "RGBA").save(os.path.join(salida, "cuerpo.png"))
json.dump(info, open(os.path.join(salida, "piezas.json"), "w"), indent=1)

# Hoja de revisión: el cuerpo y cada pieza sobre fondo oscuro.
todas = ["cuerpo"] + [p["id"] for p in cfg["piezas"]]
hoja = Image.new("RGBA", (W, H * len(todas) // 2 + H), (20, 50, 60, 255))
for i, n in enumerate(todas):
    im = Image.open(os.path.join(salida, n + ".png"))
    im.thumbnail((W // 2, H // 2))
    hoja.alpha_composite(im, ((i % 2) * W // 2, (i // 2) * H // 2))
hoja.convert("RGB").save(os.path.join(salida, "revision.jpg"), quality=88)
print("piezas:", [p["id"] for p in cfg["piezas"]])
