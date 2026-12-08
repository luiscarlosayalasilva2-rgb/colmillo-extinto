# Hace una hoja de revisión (cuadros sueltos de un video) para mirar rápido si algo salió mal.
# Uso: python revisar.py salida/s03.mp4 salida/s03-revision.jpg 1 4 9 15 ...   (segundos dentro del video)
import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw

FFMPEG = os.path.join(os.path.dirname(__file__), 'node_modules', '@ffmpeg-installer', 'win32-x64', 'ffmpeg.exe')
video, salida, *tiempos = sys.argv[1:]
cuadros = []
with tempfile.TemporaryDirectory() as tmp:
    for i, s in enumerate(tiempos):
        f = os.path.join(tmp, f'{i}.jpg')
        subprocess.run([FFMPEG, '-loglevel', 'error', '-ss', s, '-i', video, '-frames:v', '1', '-vf', 'scale=480:-1', '-y', f], check=True)
        im = Image.open(f).convert('RGB')
        ImageDraw.Draw(im).text((6, 6), f'{s}s', fill='yellow')
        cuadros.append(im)
cols = 4
w, h = cuadros[0].size
hoja = Image.new('RGB', (w * cols, h * ((len(cuadros) + cols - 1) // cols)), 'black')
for i, im in enumerate(cuadros):
    hoja.paste(im, ((i % cols) * w, (i // cols) * h))
hoja.save(salida, quality=85)
print(salida)
