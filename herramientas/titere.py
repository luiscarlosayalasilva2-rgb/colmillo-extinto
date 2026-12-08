"""Títere: dobla un dibujo con una malla de triángulos para crear un ciclo de caminata.

Uso: python titere.py DIBUJO.png CARPETA_SALIDA [cuadros]
Las articulaciones están marcadas abajo para el dientes de sable oficial (smilodon-caminando.png, 1103x605).
Cada cuadro sale como PNG transparente: NN.png. También deja una hoja de revisión.
"""
import math, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
from scipy.spatial import Delaunay

entrada, salida = sys.argv[1], sys.argv[2]
N = int(sys.argv[3]) if len(sys.argv) > 3 else 26
MARGEN = 90
os.makedirs(salida, exist_ok=True)

src = np.asarray(Image.open(entrada).convert("RGBA")).astype(np.float32)
H0, W0 = src.shape[:2]
W, H = W0 + 2 * MARGEN, H0 + 2 * MARGEN

# ---- Patas: (cadera/hombro, rodilla/codo, pata), ancho en cada punto, desfase del paso, amplitud ----
PATAS = {
    "trasera_cerca": dict(p=(150, 300), k=(70, 440), f=(70, 575), w=(70, 45, 40), fase=0.0, amp=12),
    "trasera_lejos": dict(p=(330, 370), k=(300, 470), f=(400, 565), w=(55, 40, 38), fase=math.pi, amp=15),
    "delantera_cerca": dict(p=(555, 340), k=(570, 450), f=(605, 570), w=(80, 60, 55), fase=math.pi, amp=16),
    "delantera_lejos": dict(p=(780, 390), k=(875, 470), f=(860, 560), w=(60, 45, 45), fase=0.0, amp=14),
}
CABEZA = [(900, 90), (1000, 110), (1090, 165), (960, 230), (1030, 340), (1060, 300), (880, 230)]
COLA = [(110, 250), (60, 240), (20, 245), (40, 270)]
FIJOS_CUERPO = [(250, 160), (420, 90), (600, 50), (760, 80), (300, 260), (480, 250), (680, 240), (840, 170),
                (420, 360), (620, 300), (230, 350), (720, 330)]
BORDE = [(x, y) for x in (-40, 280, 560, 840, 1143) for y in (-40, 300, 650)]


def rot(v, a):
    c, s = math.cos(a), math.sin(a)
    return np.array([c * v[0] - s * v[1], s * v[0] + c * v[1]])


def puntos(fase_global):
    """Devuelve (origen, destino) de todos los puntos de control para un instante del paso."""
    org, dst = [], []
    bob = 7 * math.sin(2 * fase_global)            # el cuerpo sube y baja dos veces por ciclo
    for x, y in BORDE:
        org.append((x, y)); dst.append((x, y))
    for x, y in FIJOS_CUERPO:
        org.append((x, y)); dst.append((x, y - bob))
    # Cabeza: acompaña el bamboleo y asiente un poco.
    asiente = 0.035 * math.sin(2 * fase_global + 0.8)
    piv = np.array([880, 200])
    for x, y in CABEZA:
        v = rot(np.array([x, y]) - piv, asiente) + piv
        org.append((x, y)); dst.append((v[0], v[1] - bob * 1.2))
    # Cola: se mece.
    for i, (x, y) in enumerate(COLA):
        org.append((x, y)); dst.append((x, y - bob + (i * 4) * math.sin(fase_global * 2 + 1)))
    # Patas: el muslo gira en la cadera; la pierna dobla la rodilla al levantarse.
    for nombre, P in PATAS.items():
        p, k, f = (np.array(P[c], dtype=float) for c in ("p", "k", "f"))
        fase = fase_global + P["fase"]
        a = math.radians(P["amp"]) * math.sin(fase)                  # hacia adelante / atrás
        levanta = max(0.0, math.cos(fase))                           # solo en el tramo que avanza
        dobla = math.radians(28) * levanta * (1 if "trasera" in nombre else -1)
        k2 = p + rot(k - p, a)
        f2 = k2 + rot(f - k, a + dobla)
        f2[1] -= 10 * levanta
        for (a0, b0, a1, b1, wa, wb) in ((p, k, p, k2, P["w"][0], P["w"][1]), (k, f, k2, f2, P["w"][1], P["w"][2])):
            d0 = (b0 - a0) / (np.linalg.norm(b0 - a0) + 1e-6)
            d1 = (b1 - a1) / (np.linalg.norm(b1 - a1) + 1e-6)
            n0, n1 = np.array([-d0[1], d0[0]]), np.array([-d1[1], d1[0]])
            for t in (0.0, 0.33, 0.66, 1.0):
                w = (wa + (wb - wa) * t) / 2
                c0 = a0 + (b0 - a0) * t
                c1 = a1 + (b1 - a1) * t
                for s in (-1, 0, 1):
                    org.append(tuple(c0 + s * w * n0))
                    q = c1 + s * w * n1
                    if np.allclose(a0, p) and t == 0.0:   # la unión con el cuerpo sigue al cuerpo
                        q = q - np.array([0, bob])
                    dst.append(tuple(q))
    return np.array(org) + MARGEN, np.array(dst) + MARGEN


def deformar(org, dst):
    tri = Delaunay(dst)
    yy, xx = np.mgrid[0:H, 0:W]
    pix = np.column_stack([xx.ravel(), yy.ravel()]).astype(np.float64)
    s = tri.find_simplex(pix)
    dentro = s >= 0
    T = tri.transform[s[dentro]]
    b = np.einsum("ijk,ik->ij", T[:, :2], pix[dentro] - T[:, 2])
    bar = np.column_stack([b, 1 - b.sum(1)])
    vert = tri.simplices[s[dentro]]
    fuente = np.einsum("ij,ijk->ik", bar, org[vert])          # dónde estaba ese píxel en el dibujo original
    sx = np.full(pix.shape[0], -1.0); sy = np.full(pix.shape[0], -1.0)
    sx[dentro] = fuente[:, 0] - MARGEN; sy[dentro] = fuente[:, 1] - MARGEN
    out = np.zeros((H * W, 4), np.float32)
    for c in range(4):
        out[:, c] = map_coordinates(src[..., c], [sy, sx], order=1, mode="constant", cval=0)
    return out.reshape(H, W, 4).clip(0, 255).astype(np.uint8)


cuadros = []
for i in range(N):
    org, dst = puntos(2 * math.pi * i / N)
    img = Image.fromarray(deformar(org, dst), "RGBA")
    img.save(os.path.join(salida, f"{i:02d}.png"))
    cuadros.append(img)
    print("cuadro", i, flush=True)

# Hoja de revisión: 8 cuadros sobre fondo oscuro.
paso = max(1, N // 8)
hoja = Image.new("RGBA", (4 * W // 2, 2 * H // 2), (20, 50, 60, 255))
for j, i in enumerate(range(0, N, paso)[:8]):
    c = cuadros[i].resize((W // 2, H // 2))
    hoja.alpha_composite(c, ((j % 4) * W // 2, (j // 4) * H // 2))
hoja.convert("RGB").save(os.path.join(salida, "revision.jpg"), quality=88)
