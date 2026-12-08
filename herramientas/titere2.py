"""Títere 2 · caminata natural de un cuadrúpedo a partir de un dibujo plano.

Uso: python titere2.py RIG.json CARPETA_SALIDA
Lo que lo hace natural (según estudios de la marcha de gatos):
- Orden lateral de las patas: trasera cerca -> delantera cerca -> trasera lejos -> delantera lejos (desfase 1/4).
- Cada pata pasa el 65 % del ciclo apoyada; el pie apoyado queda FIJO en el suelo (no patina).
- La rodilla se calcula sola con cinemática inversa (dos huesos) a partir de cadera y pie.
- Hombros y cadera suben y bajan por turnos; la cabeza se mantiene más estable; la cola se mece.
El dibujo se dobla con una malla de triángulos (como la herramienta Puppet). Salen PNG transparentes NN.png
y "rig.json" con la longitud del paso, para mover el cuerpo a la velocidad exacta en la escena.
"""
import json, math, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
from scipy.spatial import Delaunay

rig = json.load(open(sys.argv[1], encoding="utf-8"))
salida = sys.argv[2]
os.makedirs(salida, exist_ok=True)
src = np.asarray(Image.open(rig["dibujo"]).convert("RGBA")).astype(np.float32)
H0, W0 = src.shape[:2]
M = rig.get("margen", 100)
W, H = W0 + 2 * M, H0 + 2 * M
N = rig.get("cuadros", 36)
PASO = rig["paso"]                 # longitud de la zancada, en píxeles del dibujo
APOYO = rig.get("apoyo", 0.65)     # fracción del ciclo con el pie en el suelo
ALTURA = rig.get("levanta", 26)    # cuánto se levanta el pie al avanzar


def rot(v, a):
    c, s = math.cos(a), math.sin(a)
    return np.array([c * v[0] - s * v[1], s * v[0] + c * v[1]])


def ik(cadera, pie, l1, l2, signo):
    """Rodilla para que el muslo mida l1 y la pierna l2 (si no alcanza, estira la pata)."""
    d = pie - cadera
    dist = np.linalg.norm(d)
    dist_ok = min(dist, l1 + l2 - 1e-3)
    if dist > dist_ok:  # no alcanza: el pie queda donde llega la pata estirada
        pie = cadera + d / dist * dist_ok
        d = pie - cadera
        dist = dist_ok
    a = (l1 ** 2 + dist ** 2 - l2 ** 2) / (2 * l1 * dist)
    ang = math.acos(max(-1.0, min(1.0, a)))
    u = d / dist
    rodilla = cadera + rot(u, signo * ang) * l1
    return rodilla, pie


def pie_en(u, neutro, suelo):
    """Posición del pie (relativa al cuerpo) en la fracción u del ciclo de esa pata."""
    if u < APOYO:                       # apoyado: retrocede respecto al cuerpo a velocidad constante
        s = u / APOYO
        return np.array([neutro + PASO / 2 - s * PASO, suelo]), 0.0
    s = (u - APOYO) / (1 - APOYO)       # en el aire: avanza rápido y se levanta
    e = 0.5 - 0.5 * math.cos(math.pi * s)
    return np.array([neutro - PASO / 2 + e * PASO, suelo - ALTURA * math.sin(math.pi * s)]), s


def puntos(fase):
    org, dst = [], []

    def agrega(p0, p1):
        org.append(tuple(p0)); dst.append(tuple(p1))

    hombros = 5 * math.sin(2 * math.pi * (2 * fase + 0.25))   # sube y baja dos veces por zancada
    cadera_y = 5 * math.sin(2 * math.pi * (2 * fase))
    x_h, x_c = rig["x_hombros"], rig["x_cadera"]

    def alto_en(x):  # bamboleo del lomo interpolado entre cadera y hombros
        t = min(1, max(0, (x - x_c) / (x_h - x_c)))
        return cadera_y + (hombros - cadera_y) * t

    for p in rig["borde"]:
        agrega(p, p)
    for p in rig["cuerpo"]:
        agrega(p, (p[0], p[1] - alto_en(p[0])))
    piv = np.array(rig["cabeza_pivote"], dtype=float)
    asiente = 0.02 * math.sin(2 * math.pi * (2 * fase + 0.6))
    for p in rig["cabeza"]:
        v = rot(np.array(p, float) - piv, asiente) + piv
        agrega(p, (v[0], v[1] - 0.5 * hombros))      # la cabeza se mueve menos que los hombros
    for i, p in enumerate(rig["cola"]):
        agrega(p, (p[0], p[1] - cadera_y + i * 5 * math.sin(2 * math.pi * fase + 1)))

    for P in rig["patas"]:
        c0, k0, f0 = (np.array(P[n], float) for n in ("cadera", "rodilla", "pie"))
        l1, l2 = np.linalg.norm(k0 - c0), np.linalg.norm(f0 - k0)
        signo = 1 if np.cross(f0 - c0, k0 - c0) > 0 else -1
        signo = -signo  # el ángulo en ik() se mide desde la línea cadera-pie hacia la rodilla
        u = (fase + P["desfase"]) % 1.0
        pie, en_aire = pie_en(u, c0[0] + P["neutro"], f0[1])
        c1 = c0 - np.array([0, alto_en(c0[0])])
        k1, pie = ik(c1, pie, l1, l2, signo)
        # La pata: puntos a lo largo del muslo y la pierna, con su ancho.
        for (a0, b0, a1, b1, wa, wb) in ((c0, k0, c1, k1, P["ancho"][0], P["ancho"][1]),
                                         (k0, f0, k1, pie, P["ancho"][1], P["ancho"][2])):
            d0 = (b0 - a0) / np.linalg.norm(b0 - a0); d1 = (b1 - a1) / np.linalg.norm(b1 - a1)
            n0, n1 = np.array([-d0[1], d0[0]]), np.array([-d1[1], d1[0]])
            for t in (0.0, 0.25, 0.5, 0.75):
                w = (wa + (wb - wa) * t) / 2
                for s in (-1, 0, 1):
                    agrega(a0 + (b0 - a0) * t + s * w * n0, a1 + (b1 - a1) * t + s * w * n1)
        # La pata (mano): plana sobre el suelo al apoyar; los dedos apuntan un poco abajo en el aire.
        inclina = -0.35 * math.sin(math.pi * en_aire) if en_aire else 0.0
        for dx, dy in P["mano"]:
            v = rot(np.array([dx, dy], float), inclina)
            agrega(f0 + np.array([dx, dy]), pie + v)
    o = np.array(org) + M
    d = np.array(dst) + M
    return o, d


def deformar(org, dst):
    tri = Delaunay(dst)
    yy, xx = np.mgrid[0:H, 0:W]
    pix = np.column_stack([xx.ravel(), yy.ravel()]).astype(np.float64)
    s = tri.find_simplex(pix)
    ok = s >= 0
    T = tri.transform[s[ok]]
    b = np.einsum("ijk,ik->ij", T[:, :2], pix[ok] - T[:, 2])
    bar = np.column_stack([b, 1 - b.sum(1)])
    fuente = np.einsum("ij,ijk->ik", bar, org[tri.simplices[s[ok]]])
    sx = np.full(len(pix), -1.0); sy = np.full(len(pix), -1.0)
    sx[ok] = fuente[:, 0] - M; sy[ok] = fuente[:, 1] - M
    out = np.zeros((H * W, 4), np.float32)
    for c in range(4):
        out[:, c] = map_coordinates(src[..., c], [sy, sx], order=1, mode="constant", cval=0)
    return out.reshape(H, W, 4).clip(0, 255).astype(np.uint8)


imgs = []
for i in range(N):
    o, d = puntos(i / N)
    im = Image.fromarray(deformar(o, d), "RGBA")
    im.save(os.path.join(salida, f"{i:02d}.png"))
    imgs.append(im)
    print("cuadro", i, flush=True)
json.dump({"cuadros": N, "paso": PASO, "margen": M, "ancho": W, "alto": H}, open(os.path.join(salida, "rig.json"), "w"))

# Hoja de revisión con 8 cuadros.
hoja = Image.new("RGBA", (4 * W // 2, 2 * H // 2), (20, 50, 60, 255))
for j, i in enumerate(range(0, N, max(1, N // 8))[:8]):
    hoja.alpha_composite(imgs[i].resize((W // 2, H // 2)), ((j % 4) * W // 2, (j // 4) * H // 2))
hoja.convert("RGB").save(os.path.join(salida, "revision.jpg"), quality=88)
