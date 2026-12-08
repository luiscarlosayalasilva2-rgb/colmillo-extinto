"""Llama a una herramienta de G-Labs Studio (el programa local de imágenes y videos).

Uso:  python glabs.py HERRAMIENTA ARGUMENTOS.json
La clave se lee de la variable de entorno GLABS_KEY (nunca se guarda en archivos).
Imprime el JSON de respuesta de la herramienta, sin las vistas previas en base64.
"""
import json, os, sys, urllib.request

sys.stdout.reconfigure(encoding="utf-8")
herramienta, archivo = sys.argv[1], sys.argv[2]
argumentos = json.load(open(archivo, encoding="utf-8"))
cuerpo = json.dumps({"jsonrpc": "2.0", "id": 1, "method": "tools/call",
                     "params": {"name": herramienta, "arguments": argumentos}}).encode()
req = urllib.request.Request("http://127.0.0.1:8765/mcp", data=cuerpo, headers={
    "Authorization": "Bearer " + os.environ["GLABS_KEY"],
    "Content-Type": "application/json",
    "Accept": "application/json, text/event-stream"})
with urllib.request.urlopen(req, timeout=120) as r:
    texto = r.read().decode("utf-8")
datos = json.loads(texto[texto.find("{"):])
if "error" in datos:
    print(json.dumps(datos["error"], ensure_ascii=False, indent=1))
    sys.exit(1)
for parte in datos["result"]["content"]:
    if parte.get("type") == "text":
        print(parte["text"])
