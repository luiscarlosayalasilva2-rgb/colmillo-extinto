"""Genera un lote de dibujos con G-Labs Studio (2 opciones por dibujo), los recorta y arma una hoja para elegir.

Uso: python lote_dibujos.py LOTE.json
LOTE.json: {"nombre": "lote-1", "dibujos": [{"id": "smilodon-acechando", "animal": "...", "fondo": false}, ...]}
- "animal": la parte del texto que describe el animal, su pose y sus rasgos.
- "fondo": true para fondos (sin verde, sin recorte).
La clave se lee de la variable de entorno GLABS_KEY. Gasta generaciones de las cuentas del usuario.
"""
import json, os, shutil, subprocess, sys, time, urllib.request
from PIL import Image, ImageDraw, ImageFont

sys.stdout.reconfigure(encoding="utf-8")
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRUEBAS = os.path.join(BASE, "dibujos", "pruebas")
REFERENCIA = os.path.join(BASE, "dibujos", "oficiales", "smilodon-caminando-original-verde.jpg")
RECORTAR = os.path.join(BASE, "herramientas", "recortar.py")

ESTILO = ("Style: clean flat vector art with NO outlines, simple shapes, two-tone cel shading (one base color and one "
          "darker shadow tone per area), a few small soft highlights, no texture, no gradients on the subject, like a "
          "modern motion-graphics explainer. Use the reference image ONLY for the art style (flat shapes, shading, "
          "colors, level of detail); do not copy its animal or its pose.")
FONDO_VERDE = ("The entire subject visible with empty space around it. Background: perfectly flat solid chroma-key "
               "green (#00FF00) filling the whole image, no ground, no cast shadow, no scenery, no text, no watermark.")


def llamar(herramienta, argumentos):
    cuerpo = json.dumps({"jsonrpc": "2.0", "id": 1, "method": "tools/call",
                         "params": {"name": herramienta, "arguments": argumentos}}).encode()
    req = urllib.request.Request("http://127.0.0.1:8765/mcp", data=cuerpo, headers={
        "Authorization": "Bearer " + os.environ["GLABS_KEY"], "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream"})
    with urllib.request.urlopen(req, timeout=120) as r:
        texto = r.read().decode("utf-8")
    datos = json.loads(texto[texto.find("{"):])
    if "error" in datos:
        raise RuntimeError(json.dumps(datos["error"], ensure_ascii=False))
    partes = [p["text"] for p in datos["result"]["content"] if p.get("type") == "text"]
    return json.loads(partes[0])


lote = json.load(open(sys.argv[1], encoding="utf-8"))
os.makedirs(PRUEBAS, exist_ok=True)

# 1. Pedir todos los dibujos a la vez (sin esperar).
tareas = {}
for d in lote["dibujos"]:
    if d.get("fondo"):
        prompt = ("Flat 2D vector illustration, background plate for an animated educational documentary, 16:9. "
                  + d["animal"] + " " + ESTILO + " No animals, no people, no text, no watermark.")
    else:
        prompt = ("Flat 2D vector illustration for an animated educational documentary, same art style as the "
                  "reference image. " + d["animal"] + " " + ESTILO + " " + FONDO_VERDE)
    r = llamar("generate_image", {"model": "flow/nano_banana_pro", "aspect_ratio": "16:9", "count": 2,
                                  "reference_images": [REFERENCIA], "wait_seconds": 0, "preview": False,
                                  "prompt": prompt})
    tareas[d["id"]] = [t["task_id"] for t in r["tasks"]]
    print("pedido:", d["id"], tareas[d["id"]], flush=True)

# 2. Esperar cada tarea y copiar sus archivos.
resultados = {}
for d in lote["dibujos"]:
    resultados[d["id"]] = []
    for n, tid in enumerate(tareas[d["id"]], 1):
        for _ in range(12):
            r = llamar("get_task", {"task_id": tid, "wait_seconds": 50, "preview": False})
            t = r["tasks"][0]
            if t["status"] in ("completed", "failed", "error", "stopped"):
                break
        if t["status"] != "completed" or not t.get("files"):
            print("FALLO:", d["id"], tid, t.get("status"), t.get("error", ""), flush=True)
            continue
        destino = os.path.join(PRUEBAS, f"{d['id']}-{n}.jpg")
        shutil.copy(t["files"][0], destino)
        if not d.get("fondo"):
            subprocess.run([sys.executable, "-I", RECORTAR, destino, destino[:-4] + ".png"], check=True,
                           capture_output=True)
            resultados[d["id"]].append(destino[:-4] + ".png")
        else:
            resultados[d["id"]].append(destino)
        print("listo:", d["id"], n, flush=True)

# 3. Hoja para elegir: cada opción sobre el fondo azul del video, con su nombre.
celdas = []
fuente = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 26)
for ident, archivos in resultados.items():
    for n, a in enumerate(archivos, 1):
        celda = Image.new("RGB", (800, 450), (0x0E, 0x30, 0x3D))
        im = Image.open(a)
        im.thumbnail((760, 380))
        celda.paste(im, ((800 - im.width) // 2, 50 + (380 - im.height) // 2), im if im.mode == "RGBA" else None)
        ImageDraw.Draw(celda).text((12, 10), f"{ident}  ·  opción {n}", font=fuente, fill="#F6AF58")
        celdas.append(celda)
if celdas:
    col = 2
    filas = (len(celdas) + col - 1) // col
    hoja = Image.new("RGB", (col * 806 + 6, filas * 456 + 6), "black")
    for i, c in enumerate(celdas):
        hoja.paste(c, (6 + (i % col) * 806, 6 + (i // col) * 456))
    ruta = os.path.join(PRUEBAS, f"hoja-{lote['nombre']}.jpg")
    hoja.save(ruta, quality=88)
    print("hoja:", ruta)
