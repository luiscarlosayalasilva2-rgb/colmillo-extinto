"""Dientes de sable dibujado 100 % con código (sin ninguna imagen de referencia en el video).

Cada forma es una lista de puntos que se suaviza con curvas (Catmull-Rom); los puntos marcados con "*" quedan en
punta (orejas, colmillos, dedos). Sale el mismo formato que vectorizar_entero.py, así el esqueleto de Blender
(titere_vector.py) lo anima igual: "silueta" (una sola forma con patas cercanas), "lejos" (patas del otro lado)
y "manchas" (tonos encima).

Uso: python dibujar_smilodon.py SALIDA.json        (también deja SALIDA-vista.png para revisar)
Lienzo: 1103 × 605, mirando a la derecha, suelo en y = 592.
"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw

W, H = 1103, 605
C = {'base': '#C99B64', 'sombra': '#A97A4A', 'claro': '#EEDCC0', 'oscuro': '#3B2A1D',
     'lejos': '#8E6A45', 'colmillo': '#F3E7C8', 'nariz': '#4A3022', 'manchas': '#B5854F'}


def curva(puntos, cerrada=True, paso=4.0):
    """Curva suave que pasa por los puntos. Un punto '*' (tupla de 3) queda en punta."""
    P = [(float(p[0]), float(p[1])) for p in puntos]
    punta = [len(p) > 2 for p in puntos]
    n = len(P)
    salida = []
    tramos = n if cerrada else n - 1
    for i in range(tramos):
        p0, p1, p2, p3 = P[(i - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]
        if not cerrada:
            p0 = P[max(i - 1, 0)]
            p3 = P[min(i + 2, n - 1)]
        # en las puntas la tangente se anula (esquina)
        t1 = np.zeros(2) if punta[i] else (np.array(p2) - np.array(p0)) / 2
        t2 = np.zeros(2) if punta[(i + 1) % n] else (np.array(p3) - np.array(p1)) / 2
        largo = np.hypot(p2[0] - p1[0], p2[1] - p1[1])
        k = max(2, int(largo / paso))
        for j in range(k):
            s = j / k
            h1, h2, h3, h4 = 2 * s ** 3 - 3 * s ** 2 + 1, -2 * s ** 3 + 3 * s ** 2, s ** 3 - 2 * s ** 2 + s, s ** 3 - s ** 2
            q = h1 * np.array(p1) + h2 * np.array(p2) + h3 * t1 + h4 * t2
            salida.append([round(float(q[0]), 1), round(float(q[1]), 1)])
    if not cerrada:
        salida.append([round(P[-1][0], 1), round(P[-1][1], 1)])
    return salida


def elipse(cx, cy, rx, ry, rot=0.0, n=24):
    a = np.radians(rot)
    return [[round(cx + rx * np.cos(t) * np.cos(a) - ry * np.sin(t) * np.sin(a), 1),
             round(cy + rx * np.cos(t) * np.sin(a) + ry * np.sin(t) * np.cos(a), 1)] for t in np.linspace(0, 2 * np.pi, n, endpoint=False)]


# ------------------------------------------------------------------ silueta: cuerpo + cabeza + cola + patas cercanas
SILUETA = [
    # lomo: joroba en los hombros y baja hacia la cadera
    (186, 176), (280, 150), (380, 126), (480, 104), (580, 82), (660, 70), (730, 78), (790, 96),
    # nuca, oreja chica y redonda atrás del cráneo, frente que baja al hocico corto
    (836, 104), (872, 84), (896, 70), (900, 52), (916, 40), (936, 44), (944, 60), (972, 56), (1012, 62),
    (1046, 80), (1072, 104), (1088, 124), (1100, 138, '*'), (1100, 156), (1094, 176), (1084, 194), (1066, 206),
    # colmillo largo y curvo
    (1056, 210, '*'), (1050, 258), (1040, 306), (1024, 356, '*'), (1046, 316), (1064, 266), (1074, 216, '*'),
    # mandíbula profunda, garganta y pecho
    (1060, 230), (1036, 246), (1004, 256), (968, 258), (934, 266), (902, 290), (874, 326), (846, 366), (806, 396),
    # pata delantera cercana: brazo muy grueso (como de oso), mano ancha
    (716, 408), (690, 446), (680, 500), (682, 544), (700, 568), (714, 584, '*'), (700, 593), (640, 593),
    (580, 593, '*'), (556, 584), (548, 556), (544, 508), (532, 458), (512, 422),
    # panza que sube hacia la ingle
    (460, 394), (400, 380), (346, 372), (300, 370),
    # pata trasera cercana: muslo grande, rodilla adelante, garrón atrás
    (262, 392), (230, 428), (200, 458), (166, 480), (134, 500), (122, 534), (132, 566), (146, 584, '*'),
    (128, 593), (70, 593), (24, 593, '*'), (14, 574), (24, 544), (36, 504), (42, 460), (52, 404),
    (66, 344), (84, 290), (102, 258),
    # cola corta
    (96, 256), (68, 266), (44, 268, '*'), (32, 254), (48, 238), (80, 232), (108, 226), (138, 200),
]
LEJOS = [
    {'id': 'trasera-lejos', 'corte': 352, 'puntos': curva([
        (262, 300), (330, 296), (400, 316), (410, 370), (398, 430), (382, 470), (372, 506), (392, 540),
        (426, 566), (438, 584, '*'), (424, 593), (360, 593), (322, 593, '*'), (316, 572), (322, 540),
        (316, 500), (300, 460), (282, 410), (262, 360)])},
    {'id': 'delantera-lejos', 'corte': 392, 'puntos': curva([
        (748, 300), (820, 290), (868, 320), (874, 380), (880, 440), (892, 492), (912, 530), (930, 562),
        (938, 584, '*'), (924, 593), (872, 593), (838, 593, '*'), (832, 572), (842, 540), (828, 494),
        (806, 446), (786, 400), (760, 360)])},
]

MANCHAS = [
    # --- sombra: abajo y atrás de cada volumen (la luz viene de arriba a la izquierda)
    ('sombra', [(102, 262), (150, 300), (220, 336), (292, 360), (380, 364), (460, 380), (520, 412), (534, 470),
                (544, 540), (552, 586), (580, 593, '*'), (556, 584), (528, 470), (500, 430), (430, 396), (346, 384),
                (282, 392), (232, 436), (180, 472), (140, 494), (122, 520), (110, 470), (92, 400), (80, 330)]),
    ('sombra', [(900, 296), (936, 272), (968, 266), (1004, 262), (1036, 250), (1004, 270), (964, 282), (930, 304),
                (896, 344), (864, 384), (820, 402), (850, 360)]),
    ('sombra', [(24, 544), (40, 500), (50, 460), (62, 520), (58, 570), (68, 593), (24, 593, '*'), (14, 574)]),
    ('sombra', [(690, 446), (680, 500), (682, 544), (700, 568), (690, 520), (694, 470)]),
    # --- manchas suaves del pelaje
    ('manchas', elipse(360, 196, 20, 10, -12)), ('manchas', elipse(430, 236, 15, 8, -8)),
    ('manchas', elipse(300, 232, 13, 7, -20)), ('manchas', elipse(520, 176, 16, 8, -6)),
    ('manchas', elipse(600, 236, 12, 7, -4)), ('manchas', elipse(250, 276, 11, 6, -25)),
    ('manchas', elipse(680, 180, 12, 7, -10)),
    # --- claro: panza, pecho, mejilla y hocico
    ('claro', [(306, 360), (362, 350), (440, 354), (496, 372), (468, 386), (400, 376), (342, 372), (302, 374)]),
    ('claro', [(880, 236), (904, 250), (930, 266), (902, 292), (874, 326), (850, 362), (826, 384), (840, 330),
               (860, 280)]),
    ('claro', [(1000, 150), (1040, 136), (1078, 140), (1094, 164), (1084, 192), (1060, 204), (1028, 206), (1004, 192),
               (990, 170)]),
    ('claro', [(948, 240), (996, 236), (1036, 238), (1004, 252), (968, 254)]),
    # --- colmillo marfil
    ('colmillo', [(1056, 210, '*'), (1066, 213), (1074, 216, '*'), (1064, 266), (1046, 316), (1024, 356, '*'),
                  (1040, 306), (1050, 258)]),
    # --- oscuro: nariz, ojo de felino, comisura, interior de la oreja, ceja, dedos
    ('oscuro', [(1080, 130), (1100, 138, '*'), (1100, 156), (1088, 160), (1076, 146)]),
    ('oscuro', [(976, 102), (994, 92), (1018, 94, '*'), (1004, 106), (986, 108)]),
    ('oscuro', [(990, 212), (1030, 210), (1060, 206), (1044, 218), (996, 220)]),
    ('oscuro', [(906, 52), (918, 44), (932, 48), (936, 62), (920, 68)]),
    ('sombra', [(960, 82), (1000, 78), (1030, 86), (1000, 88), (966, 92)]),
    ('oscuro', [(642, 572), (648, 590), (638, 590)]), ('oscuro', [(664, 570), (672, 590), (660, 590)]),
    ('oscuro', [(82, 572), (88, 590), (78, 590)]), ('oscuro', [(104, 572), (110, 590), (100, 590)]),
]

def main(salida):
    datos = {'ancho': W, 'alto': H, 'suelo': 592, 'silueta': curva(SILUETA),
             'lejos': [dict(L, color=C['lejos']) for L in LEJOS], 'manchas': [],
             'colores': {k: C[k] for k in ('base', 'sombra', 'claro', 'oscuro')}}
    for tono, pts in MANCHAS:
        forma = pts if isinstance(pts[0], list) else curva(pts)
        datos['manchas'].append({'tono': 'sombra' if tono in ('sombra', 'manchas') else 'claro' if tono in ('claro', 'colmillo') else 'oscuro',
                                 'color': C[tono], 'puntos': forma, 'area': 1})
    json.dump(datos, open(salida, 'w', encoding='utf-8'))
    # vista de control (con línea oscura alrededor)
    esc = 2
    im = Image.new('RGB', (W * esc, H * esc), '#56707A')
    d = ImageDraw.Draw(im)
    pts = lambda P: [(x * esc, y * esc) for x, y in P]
    for L in datos['lejos']:
        d.polygon(pts(L['puntos']), fill=L['color'], outline='#141C22', width=6)
    d.polygon(pts(datos['silueta']), fill=C['base'], outline='#141C22', width=6)
    for m in datos['manchas']:
        d.polygon(pts(m['puntos']), fill=m['color'])
    im = im.resize((W, H), Image.LANCZOS)
    im.save(salida.replace('.json', '-vista.png'))
    print('listo:', len(datos['silueta']), 'puntos en la silueta,', len(datos['manchas']), 'manchas')


if __name__ == '__main__':
    main(sys.argv[1])
