"""Transcribe videos con Whisper en Groq y guarda un guion por video."""
import json, os, re, subprocess, sys, tempfile, time, uuid, urllib.request, urllib.error

sys.stdout.reconfigure(encoding="utf-8")
KEY = os.environ["GROQ_API_KEY"]
ORIGEN, DESTINO = sys.argv[1], sys.argv[2]
os.makedirs(DESTINO, exist_ok=True)


def enviar(audio):
    limite = uuid.uuid4().hex
    campos = {"model": "whisper-large-v3", "response_format": "verbose_json", "language": "en", "temperature": "0"}
    cuerpo = b""
    for k, v in campos.items():
        cuerpo += f'--{limite}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    cuerpo += f'--{limite}\r\nContent-Disposition: form-data; name="file"; filename="audio.mp3"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode()
    cuerpo += open(audio, "rb").read() + f"\r\n--{limite}--\r\n".encode()
    cab = {"Authorization": "Bearer " + KEY, "Content-Type": "multipart/form-data; boundary=" + limite,
           "User-Agent": "transcribe-script/1.0"}
    for _ in range(8):
        try:
            req = urllib.request.Request("https://api.groq.com/openai/v1/audio/transcriptions", data=cuerpo, headers=cab)
            with urllib.request.urlopen(req, timeout=300) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            texto = e.read().decode(errors="replace")[:300]
            if e.code != 429 and e.code < 500:
                raise SystemExit(f"Groq {e.code}: {texto}")
            espera = int(float(e.headers.get("retry-after") or 30)) + 2
            if espera > 420:
                raise SystemExit(f"Limite de Groq: hay que esperar {espera} segundos. Vuelve a ejecutar despues.")
            print(f"  limite de Groq, espero {espera}s", flush=True)
            time.sleep(espera)
    raise SystemExit("Groq no respondio")


def reloj(s):
    return f"{int(s) // 60}:{int(s) % 60:02d}"


for nombre in sorted(os.listdir(ORIGEN)):
    if not nombre.endswith(".mp4"):
        continue
    salida = os.path.join(DESTINO, nombre[:-4] + ".md")
    if os.path.exists(salida):
        print("ya estaba:", nombre)
        continue
    with tempfile.TemporaryDirectory() as tmp:
        audio = os.path.join(tmp, "a.mp3")
        subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(ORIGEN, nombre), "-vn", "-ac", "1", "-ar", "16000",
                        "-b:a", "48k", audio], check=True)
        r = enviar(audio)

    bloques, actual, inicio = [], [], None
    for seg in r["segments"]:
        if inicio is None:
            inicio = seg["start"]
        actual.append(seg["text"].strip())
        if seg["end"] - inicio >= 30 and actual[-1].endswith((".", "?", "!")):
            bloques.append((inicio, " ".join(actual)))
            actual, inicio = [], None
    if actual:
        bloques.append((inicio, " ".join(actual)))

    palabras = len(r["text"].split())
    dur = r["duration"]
    video_id = re.search(r"\[([\w-]{11})\]", nombre).group(1)
    with open(salida, "w", encoding="utf-8") as f:
        f.write(f"# {nombre[11:-18]}\n\n")
        f.write(f"Video: https://www.youtube.com/watch?v={video_id}\n")
        f.write(f"Duracion: {reloj(dur)} | Palabras: {palabras} | Ritmo: {palabras / dur * 60:.0f} palabras por minuto\n\n")
        f.write("Transcripcion automatica (Groq Whisper), solo para estudio.\n\n")
        for t, texto in bloques:
            f.write(f"**[{reloj(t)}]** {texto}\n\n")
    ultimo = r["segments"][-1]["end"]
    print(f"OK {nombre[:8]} | {reloj(dur)} (texto hasta {reloj(ultimo)}) | {palabras} palabras | {palabras / dur * 60:.0f} ppm", flush=True)
