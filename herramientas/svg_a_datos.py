"""Convierte un SVG de VTracer en datos para animar (coordenadas absolutas, solo curvas cúbicas).

Uso: python svg_a_datos.py ENTRADA.svg SALIDA.json
Salida: {"ancho", "alto", "formas": [{"f": color, "s": [[x0, y0, x1, y1, x2, y2, x3, y3, ...], ...]}]}
Cada subtrazo empieza con su punto inicial y sigue con grupos de 6 números (control1, control2, punto).
"""
import json, re, sys

entrada, salida = sys.argv[1], sys.argv[2]
svg = open(entrada, encoding="utf-8").read()
ancho = float(re.search(r'width="([\d.]+)"', svg).group(1))
alto = float(re.search(r'height="([\d.]+)"', svg).group(1))
NUM = re.compile(r"-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?")
TOK = re.compile(r"[MmCcLlZzHhVv]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?")

formas = []
for m in re.finditer(r"<path([^>]*)/?>", svg):
    attrs = m.group(1)
    d = re.search(r'd="([^"]*)"', attrs).group(1)
    fill = re.search(r'fill="([^"]*)"', attrs).group(1)
    tx = ty = 0.0
    t = re.search(r'transform="translate\(([-\d.]+)[ ,]+([-\d.]+)\)"', attrs)
    if t:
        tx, ty = float(t.group(1)), float(t.group(2))
    toks = TOK.findall(d)
    i, cmd = 0, None
    x = y = 0.0
    sx = sy = 0.0
    subs, actual = [], None
    while i < len(toks):
        if re.match(r"[A-Za-z]", toks[i]):
            cmd = toks[i]; i += 1
            if cmd in "Zz":
                x, y = sx, sy
                if actual: subs.append(actual); actual = None
                continue
        if cmd in "Mm":
            nx, ny = float(toks[i]), float(toks[i + 1]); i += 2
            if cmd == "m": nx += x; ny += y
            x, y = nx, ny; sx, sy = x, y
            if actual: subs.append(actual)
            actual = [x, y]
            cmd = "L" if cmd == "M" else "l"   # números extra tras M son líneas
        elif cmd in "Cc":
            v = [float(toks[i + k]) for k in range(6)]; i += 6
            if cmd == "c":
                v = [v[0] + x, v[1] + y, v[2] + x, v[3] + y, v[4] + x, v[5] + y]
            actual += v
            x, y = v[4], v[5]
        elif cmd in "Ll":
            nx, ny = float(toks[i]), float(toks[i + 1]); i += 2
            if cmd == "l": nx += x; ny += y
            actual += [x, y, nx, ny, nx, ny]   # línea como curva
            x, y = nx, ny
        else:
            raise SystemExit("comando no soportado: " + cmd)
    if actual: subs.append(actual)
    subs = [[round(c + (tx if k % 2 == 0 else ty), 2) for k, c in enumerate(s)] for s in subs]
    formas.append({"f": fill, "s": subs})

json.dump({"ancho": ancho, "alto": alto, "formas": formas}, open(salida, "w"), separators=(",", ":"))
print(len(formas), "formas,", sum(len(s) for f in formas for s in f["s"]) // 2, "puntos")
