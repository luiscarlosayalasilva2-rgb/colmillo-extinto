#!/usr/bin/env bash
# Crea varias secciones una tras otra y les pone su parte de la voz.
# Uso: bash producir.sh 04 05 06 ...
cd "$(dirname "$0")"
FF=node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe
VOZ="C:/Users/Luis/Downloads/Generated Audio December 06, 2026 - 10_28PM.wav"
# Pone a la sección su parte de la voz. Se corta con atrim (saltar con -ss dentro del WAV pasados ~6 min da audio vacío).
ponervoz() {
  "$FF" -loglevel error -y -i salida/s$1.mp4 -i "$VOZ" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest     -filter_complex "[1:a]atrim=start=$2:end=$3,asetpts=PTS-STARTPTS,loudnorm=I=-15:TP=-1.5:LRA=11,apad[a]"     ../../videos/video-01-seccion-$1.mp4
}
if [ "$1" = "--solo-voz" ]; then shift; for n in "$@"; do
  ponervoz "$n" "$(grep -oP "INICIO = \K[0-9.]+" src/scenes/s$n.tsx)" "$(grep -oP "FIN = \K[0-9.]+" src/scenes/s$n.tsx)"; echo "voz s$n"; done; exit; fi
for n in "$@"; do
  ini=$(grep -oP "INICIO = \K[0-9.]+" src/scenes/s$n.tsx)
  fin=$(grep -oP "FIN = \K[0-9.]+" src/scenes/s$n.tsx)
  rm -f salida/s$n.mp4
  DISABLE_TELEMETRY=true npx tsx render.ts s$n ./src/proyectos/s$n.ts > salida/log-s$n.txt 2>&1
  if [ ! -f salida/s$n.mp4 ]; then echo "FALLÓ s$n"; grep -iE "error" salida/log-s$n.txt | head -3; continue; fi
  ponervoz "$n" "$ini" "$fin"
  echo "LISTO s$n ($(date +%T))"
done
