#!/usr/bin/env bash
# Une las 12 secciones y pone la voz completa una sola vez.
# Cada sección se recorta (de a una, para no gastar memoria) a su número exacto de cuadros, porque el render
# sale ~0,07 s más largo y, sumado, la imagen se atrasaría ~1 s respecto a la voz.
cd "$(dirname "$0")"
FF=node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe
VOZ="C:/Users/Luis/Downloads/Generated Audio December 06, 2026 - 10_28PM.wav"
mkdir -p salida/recortes
: > salida/recortes/lista.txt
for n in 01 02 03 04 05 06 07 08 09 10 11 12; do
  ini=$(grep -oP "INICIO = \K[0-9.]+" src/scenes/s$n.tsx)
  fin=$(grep -oP "FIN = \K[0-9.]+" src/scenes/s$n.tsx)
  cuadros=$(python -c "print(round(($fin - $ini) * 30))")
  "$FF" -loglevel error -y -i salida/s$n.mp4 -frames:v "$cuadros" -an -c:v libx264 -preset veryfast -crf 18 \
    -pix_fmt yuv420p -r 30 salida/recortes/s$n.mp4 || { echo "FALLÓ recorte s$n"; exit 1; }
  echo "file 's$n.mp4'" >> salida/recortes/lista.txt
  echo "recortada s$n ($cuadros cuadros)"
done
"$FF" -loglevel error -y -f concat -safe 0 -i salida/recortes/lista.txt -c copy salida/imagen-completa.mp4
"$FF" -loglevel error -y -i salida/imagen-completa.mp4 -i "$VOZ" -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-15:TP=-1.5:LRA=11,apad" -c:a aac -b:a 192k -shortest -movflags +faststart ../../videos/video-01-completo.mp4
"$FF" -i ../../videos/video-01-completo.mp4 2>&1 | grep Duration
