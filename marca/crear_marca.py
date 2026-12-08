"""Dibuja el logo y la portada del canal Colmillo Extinto."""
import os
import random
from PIL import Image, ImageDraw, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
NEGRO, ROJO, ROJO_OSCURO, BLANCO, GRIS = (8, 8, 8), (226, 24, 30), (120, 8, 12), (245, 245, 245), (150, 150, 150)


def bezier(p0, p1, p2, p3, n=80):
    puntos = []
    for i in range(n + 1):
        t = i / n
        u = 1 - t
        puntos.append(tuple(u**3 * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t**3 * p3[k] for k in range(2)))
    return puntos


def colmillos(lado):
    """Dos colmillos de sable rojos, sobre lienzo transparente."""
    s = lado / 1000
    img = Image.new("RGBA", (lado, lado), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    def p(x, y):
        return (x * s, y * s)

    for espejo in (False, True):
        def m(x, y):
            return p(1000 - x if espejo else x, y)

        fuera = bezier(m(235, 215), m(175, 430), m(215, 660), m(405, 850))
        dentro = bezier(m(405, 850), m(345, 640), m(385, 440), m(445, 245))
        raiz = bezier(m(445, 245), m(385, 190), m(300, 180), m(235, 215))
        d.polygon(fuera + dentro + raiz, fill=ROJO)
        sombra = bezier(m(405, 850), m(315, 640), m(330, 430), m(385, 255))
        d.polygon(sombra + bezier(m(385, 255), m(405, 240), m(430, 238), m(445, 245)) + dentro[::-1], fill=ROJO_OSCURO)
    return img


def logo():
    lado = 3200
    img = Image.new("RGB", (lado, lado), NEGRO)
    d = ImageDraw.Draw(img)
    d.ellipse([60, 60, lado - 60, lado - 60], outline=ROJO, width=70)
    c = colmillos(int(lado * 0.9))
    img.paste(c, (int(lado * 0.05), int(lado * 0.04)), c)
    img.resize((800, 800), Image.LANCZOS).save(os.path.join(AQUI, "logo.png"))


def portada():
    w, h = 2560, 1440
    img = Image.new("RGB", (w, h), NEGRO)
    d = ImageDraw.Draw(img)
    random.seed(7)
    for _ in range(2600):
        x, y = random.randrange(w), random.randrange(h)
        v = random.randrange(25, 70)
        d.line([(x, y), (x + random.randrange(6, 30), y - random.randrange(6, 30))], fill=(v, v, v), width=1)

    impact = "C:/Windows/Fonts/impact.ttf"
    grande = ImageFont.truetype(impact, 190)
    chica = ImageFont.truetype(impact, 60)
    # Zona que se ve en todos los dispositivos: 1546 x 423 en el centro.
    marca = colmillos(420)
    t1, t2 = "COLMILLO ", "EXTINTO"
    ancho = d.textlength(t1, font=grande) + d.textlength(t2, font=grande)
    total = 300 + ancho
    x0 = (w - total) / 2
    img.paste(marca, (int(x0 - 80), h // 2 - 220), marca)
    x = x0 + 300
    d.text((x, h // 2 - 40), t1, font=grande, fill=BLANCO, anchor="lm")
    d.text((x + d.textlength(t1, font=grande), h // 2 - 40), t2, font=grande, fill=ROJO, anchor="lm")
    d.text((x + ancho / 2, h // 2 + 110), "LAS BESTIAS QUE DOMINARON LA PREHISTORIA", font=chica, fill=GRIS, anchor="mm")
    img.save(os.path.join(AQUI, "portada.png"))


if __name__ == "__main__":
    logo()
    portada()
    print("listo")
