// Dientes de sable (Smilodon populator) dibujado 100 % con código, sin imágenes.
// Cada pata es una pieza con articulaciones (cadera/hombro, rodilla/muñeca y pata) y camina sola:
// - orden lateral de las patas como un gato real (trasera, delantera, trasera, delantera, desfase 1/4);
// - cada pie pasa el 62 % del paso apoyado y NO patina (cinemática inversa de dos huesos);
// - el cuerpo sube y baja dos veces por paso; la cabeza se mueve menos; la cola se mece.
// Coordenadas del dibujo: x 0 a 1100, y 0 a 600 (mira a la derecha).
import {brightness, Circle, Line, Node, Path} from '@revideo/2d';
import {SimpleSignal} from '@revideo/core';

export const C = {
  piel: '#D3A263',
  pielSombra: '#B8864B',
  pielLuz: '#E6C088',
  crema: '#F1E4C6',
  cremaSombra: '#DCC7A0',
  lejos: '#AE7D46',
  lejosSombra: '#8E6436',
  mancha: '#B9874E',
  oscuro: '#3B2716',
  marfil: '#F4E9CB',
  marfilSombra: '#D7C59A',
  orejaDentro: '#A97546',
};

// Parámetros de la marcha (en píxeles del dibujo).
export const MARCHA = {
  ciclo: 1.05, // segundos por paso completo
  apoyo: 0.62, // fracción del paso con el pie en el suelo
  recorridoPie: 150, // cuánto retrocede el pie (respecto al cuerpo) mientras está apoyado
  levanta: 30,
};
// Lo que avanza el cuerpo en cada paso, para que los pies no patinen.
export const AVANCE_POR_CICLO = MARCHA.recorridoPie / MARCHA.apoyo;

type Pata = {
  cadera: [number, number];
  rodilla: [number, number];
  pie: [number, number];
  anchos: [number, number, number, number]; // muslo arriba, muslo abajo, pierna arriba, pierna abajo
  musculoAdelante: number;
  musculoAtras: number;
  desfase: number;
  neutro: number; // dónde apoya el pie, respecto a la cadera
  dobla: 1 | -1; // 1 = la articulación apunta atrás (trasera), -1 = adelante (delantera)
  color: string;
  sombra: string;
};

const PATAS: Record<string, Pata> = {
  traseraCerca: {cadera: [178, 300], rodilla: [120, 455], pie: [145, 568], anchos: [138, 58, 50, 34],
    musculoAdelante: 10, musculoAtras: 30, desfase: 0, neutro: -8, dobla: 1, color: C.piel, sombra: C.pielSombra},
  traseraLejos: {cadera: [335, 350], rodilla: [288, 462], pie: [312, 558], anchos: [96, 46, 40, 30],
    musculoAdelante: 6, musculoAtras: 16, desfase: 0.5, neutro: -8, dobla: 1, color: C.lejos, sombra: C.lejosSombra},
  delanteraCerca: {cadera: [578, 325], rodilla: [588, 470], pie: [602, 568], anchos: [150, 84, 72, 50],
    musculoAdelante: 28, musculoAtras: 10, desfase: 0.25, neutro: 22, dobla: -1, color: C.piel, sombra: C.pielSombra},
  delanteraLejos: {cadera: [772, 365], rodilla: [786, 475], pie: [796, 558], anchos: [112, 66, 56, 42],
    musculoAdelante: 16, musculoAtras: 8, desfase: 0.75, neutro: 22, dobla: -1, color: C.lejos, sombra: C.lejosSombra},
};

// Proporciones: el tronco se acorta hacia el cuello y las patas se alargan.
const CUELLO_X = 880;
const TRONCO = 0.88;
const LARGO_PATAS = 1.15;
for (const P of Object.values(PATAS)) {
  const nx = CUELLO_X + (P.cadera[0] - CUELLO_X) * TRONCO;
  const dx = nx - P.cadera[0];
  P.rodilla = [P.rodilla[0] + dx, P.cadera[1] + (P.rodilla[1] - P.cadera[1]) * LARGO_PATAS];
  P.pie = [P.pie[0] + dx, P.cadera[1] + (P.pie[1] - P.cadera[1]) * LARGO_PATAS];
  P.cadera = [nx, P.cadera[1]];
}

const dist = (a: [number, number], b: [number, number]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const grados = (r: number) => (r * 180) / Math.PI;
// Ángulo de giro (en grados) para que un hueso dibujado hacia abajo apunte en la dirección (dx, dy).
const giro = (dx: number, dy: number) => grados(Math.atan2(-dx, dy));

// Silueta de un segmento de pata dibujado hacia abajo (de y=0 a y=L), con músculos adelante (+x) y atrás (-x).
function segmento(L: number, wa: number, wb: number, adelante: number, atras: number) {
  const a = wa / 2, b = wb / 2;
  return `M ${-a} 0 C ${-a - atras} ${L * 0.32}, ${-b - atras * 0.25} ${L * 0.72}, ${-b} ${L}
    C ${-b} ${L + b * 0.55}, ${b} ${L + b * 0.55}, ${b} ${L}
    C ${b + adelante * 0.25} ${L * 0.72}, ${a + adelante} ${L * 0.32}, ${a} 0
    C ${a} ${-a * 1.05}, ${-a} ${-a * 1.05}, ${-a} 0 Z`;
}
// Franja de sombra en la parte de atrás del segmento (segundo tono).
function sombraSegmento(L: number, wa: number, wb: number, atras: number) {
  const a = wa / 2, b = wb / 2;
  return `M ${-a} 0 C ${-a - atras} ${L * 0.32}, ${-b - atras * 0.25} ${L * 0.72}, ${-b} ${L}
    L ${-b * 0.25} ${L} C ${-b * 0.3} ${L * 0.65}, ${-a * 0.35} ${L * 0.3}, ${-a * 0.2} 0 Z`;
}
// La pata (mano/pie) vista de lado, plana, con dedos hacia adelante (+x).
function mano(w: number) {
  const k = w / 60;
  return `M ${-34 * k} ${-16 * k} C ${-40 * k} ${0}, ${-30 * k} ${15 * k}, ${-8 * k} ${16 * k}
    L ${38 * k} ${16 * k} C ${56 * k} ${16 * k}, ${60 * k} ${2 * k}, ${50 * k} ${-8 * k}
    C ${38 * k} ${-20 * k}, ${8 * k} ${-26 * k}, ${-20 * k} ${-24 * k} Z`;
}

function pieEn(u: number, neutro: number, suelo: number): [number, number, number] {
  const {apoyo, recorridoPie, levanta} = MARCHA;
  if (u < apoyo) {
    const s = u / apoyo;
    return [neutro + recorridoPie / 2 - s * recorridoPie, suelo, 0];
  }
  const s = (u - apoyo) / (1 - apoyo);
  const e = 0.5 - 0.5 * Math.cos(Math.PI * s);
  return [neutro - recorridoPie / 2 + e * recorridoPie, suelo - levanta * Math.sin(Math.PI * s), s];
}

// Cinemática inversa: dónde queda la rodilla para que cadera->rodilla mida l1 y rodilla->pie mida l2.
function ik(h: [number, number], p: [number, number], l1: number, l2: number, dobla: number) {
  let dx = p[0] - h[0], dy = p[1] - h[1];
  let d = Math.hypot(dx, dy);
  const max = l1 + l2 - 0.5;
  if (d > max) {
    dx = (dx / d) * max; dy = (dy / d) * max; d = max;
  }
  const ang = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const ux = dx / d, uy = dy / d;
  const a = dobla * ang;
  const kx = h[0] + (ux * Math.cos(a) - uy * Math.sin(a)) * l1;
  const ky = h[1] + (ux * Math.sin(a) + uy * Math.cos(a)) * l1;
  return {rodilla: [kx, ky] as [number, number], pie: [h[0] + dx, h[1] + dy] as [number, number]};
}

function pata(P: Pata, fase: () => number, bob: () => number) {
  const l1 = dist(P.cadera, P.rodilla);
  const l2 = dist(P.rodilla, P.pie);
  const estado = () => {
    const u = (((fase() + P.desfase) % 1) + 1) % 1;
    const [fx, fy, aire] = pieEn(u, P.cadera[0] + P.neutro, P.pie[1] + bob()); // el pie no sigue el bamboleo
    const {rodilla, pie} = ik(P.cadera, [fx, fy], l1, l2, P.dobla);
    const muslo = giro(rodilla[0] - P.cadera[0], rodilla[1] - P.cadera[1]);
    const pierna = giro(pie[0] - rodilla[0], pie[1] - rodilla[1]);
    return {muslo, pierna, aire};
  };
  const [wa, wb, wc, wd] = P.anchos;
  return (
    <Node x={P.cadera[0]} y={P.cadera[1]} rotation={() => estado().muslo}>
      <Path data={segmento(l1, wa, wb, P.musculoAdelante, P.musculoAtras)} fill={P.color} />
      <Path data={sombraSegmento(l1, wa, wb, P.musculoAtras)} fill={P.sombra} opacity={0.45} />
      <Path data={`M ${wa * 0.12} ${l1 * 0.15} C ${wa * 0.28} ${l1 * 0.4}, ${wb * 0.2} ${l1 * 0.7}, ${wb * 0.05} ${l1 * 0.9}`}
        stroke={'#3A2614'} lineWidth={3} lineCap={'round'} opacity={0.35} />
      <Node y={l1} rotation={() => estado().pierna - estado().muslo}>
        <Path data={segmento(l2, wc, wd, P.musculoAdelante * 0.3, P.musculoAtras * 0.2)} fill={P.color} />
        <Path data={sombraSegmento(l2, wc, wd, 0)} fill={P.sombra} opacity={0.4} />
        <Node y={l2} rotation={() => -estado().pierna - 25 * Math.sin(Math.PI * estado().aire)}>
          <Path data={mano(wd * 1.65)} fill={P.color} />
          {[0.35, 0.6, 0.85].map(t => (
            <Line points={[[wd * t * 1.25, wd * 0.16], [wd * t * 1.25, wd * 0.42]]} stroke={P.sombra} lineWidth={3} lineCap={'round'} />
          ))}
        </Node>
      </Node>
    </Node>
  );
}

export function Smilodon(props: {t: SimpleSignal<number>; x?: number; y?: number; scale?: number}) {
  const fase = () => props.t() / MARCHA.ciclo;
  const bob = () => 5 * Math.sin(2 * Math.PI * 2 * fase()); // sube y baja dos veces por paso
  const lomo = () => 2.2 * Math.sin(2 * Math.PI * 2 * fase() + 0.8); // el lomo se inclina un poco

  const manchas: [number, number, number, number][] = [
    [250, 175, 26, 14], [310, 140, 22, 12], [380, 120, 28, 13], [445, 140, 20, 11], [500, 105, 24, 12],
    [560, 85, 22, 11], [620, 70, 26, 12], [690, 70, 20, 10], [740, 95, 22, 11], [300, 215, 18, 10],
    [400, 190, 24, 12], [480, 200, 18, 9], [560, 165, 24, 12], [640, 150, 20, 10], [700, 150, 18, 9],
    [210, 240, 18, 10], [360, 255, 16, 9], [520, 260, 18, 9], [610, 240, 16, 8], [820, 120, 16, 8],
  ];

  const figura = (detalles: boolean) => (
      <Node x={-550} y={-330}>
        <Node y={() => -bob()} rotation={lomo}>
          {/* Patas del lado lejano (detrás del cuerpo, más oscuras) */}
          {pata(PATAS.traseraLejos, fase, bob)}
          {pata(PATAS.delanteraLejos, fase, bob)}

          <Node x={CUELLO_X} scale={[TRONCO, 1]}><Node x={-CUELLO_X}>
          {/* Cola corta, que se mece */}
          <Node x={128} y={238} rotation={() => 6 * Math.sin(2 * Math.PI * fase() + 1)}>
            <Path data={'M 0 -22 C -30 -28, -72 -22, -102 -6 C -116 4, -110 26, -90 30 C -60 34, -28 26, 2 22 Z'} fill={C.piel} />
            <Path data={'M -70 -18 C -90 -14, -108 -6, -112 8 C -108 22, -96 30, -80 30 C -88 14, -86 -4, -70 -18 Z'} fill={C.pielSombra} />
          </Node>

          {/* Cuerpo: anca, lomo, cruz alta y pecho */}
          <Path fill={C.piel} data={`M 120 212 C 180 165, 260 130, 350 112 C 430 98, 500 70, 580 46
            C 640 30, 700 22, 760 32 C 815 42, 855 62, 880 88 L 906 160 C 896 220, 866 268, 828 306
            C 800 336, 784 372, 770 410 C 740 424, 690 420, 650 408 C 590 392, 520 372, 450 356
            C 400 345, 350 334, 305 330 C 280 352, 250 380, 210 392 C 160 400, 112 378, 98 330
            C 90 290, 98 245, 120 212 Z`} />
          {/* Sombras grandes (segundo tono): anca, hombro, panza */}
          <Path fill={C.pielSombra} opacity={0.55} data={`M 112 300 C 140 250, 210 230, 262 262 C 300 290, 305 330, 290 345
            C 262 368, 232 392, 200 396 C 150 400, 110 372, 100 330 Z`} />
          <Path fill={C.pielSombra} opacity={0.5} data={`M 560 118 C 630 108, 690 160, 708 250 C 712 318, 684 366, 640 392
            C 656 320, 652 230, 560 118 Z`} />
          <Path fill={C.pielSombra} opacity={0.35} data={`M 305 326 C 400 341, 520 366, 650 396 L 770 404 C 740 424, 690 420, 650 408
            C 590 392, 520 372, 450 356 C 400 345, 350 334, 305 330 Z`} />
          {/* Panza y pecho color crema */}
          <Path fill={C.crema} data={`M 330 334 C 400 346, 470 360, 540 374 C 610 388, 680 402, 740 410
            C 690 418, 630 408, 580 396 C 500 378, 410 358, 330 342 Z`} />
          <Path fill={C.crema} data={`M 905 166 C 884 216, 858 258, 818 300 C 798 322, 782 350, 768 384
            L 752 376 L 760 358 L 742 360 L 754 340 L 736 338 L 752 318 L 738 310 C 770 268, 818 228, 848 188
            C 864 166, 876 148, 884 130 Z`} />
          {/* Mechones de la panza */}
          <Path fill={C.crema} data={'M 430 360 L 446 374 L 456 362 L 472 378 L 482 366 L 498 382 L 508 370 L 524 386 L 534 374 L 550 390 L 560 380 L 576 394 L 586 386 L 600 388 L 430 356 Z'} />
          {/* Luces del lomo y del hombro */}
          <Path fill={C.pielLuz} opacity={0.8} data={'M 560 52 C 600 36, 650 28, 700 30 C 670 40, 620 48, 570 62 Z'} />
          <Path fill={C.pielLuz} opacity={0.7} data={'M 240 150 C 280 128, 330 116, 380 110 C 340 124, 290 140, 250 162 Z'} />
          <Circle size={[46, 22]} fill={C.pielLuz} x={640} y={110} rotation={-15} opacity={0.7} />
          {/* Manchas suaves */}
          {manchas.map(([x, y, w, h], i) => (
            <Circle size={[w, h]} x={x} y={y} rotation={(i * 37) % 60 - 30} fill={C.mancha} opacity={0.55} />
          ))}
          {/* Contornos suaves de músculos (hombro y anca) */}
          <Path data={'M 545 128 C 600 160, 612 250, 590 330'} stroke={C.pielSombra} lineWidth={5} lineCap={'round'} opacity={0.6} />
          <Path data={'M 150 262 C 200 236, 262 246, 292 300'} stroke={C.pielSombra} lineWidth={5} lineCap={'round'} opacity={0.6} />

          {detalles && (
            <Node>
              {/* Textura suave: puntitos claros y oscuros sobre la piel */}
              {Array.from({length: 150}, (_, i) => {
                const ang = (i * 137.5 * Math.PI) / 180;
                const r = Math.sqrt((i + 0.5) / 150);
                return (
                  <Circle size={2.5 + (i % 4)} x={470 + Math.cos(ang) * r * 330} y={215 + Math.sin(ang) * r * 120}
                    fill={i % 3 ? C.pielSombra : C.pielLuz} opacity={0.35} />
                );
              })}
              {/* Pelo del lomo: trazos cortos */}
              {Array.from({length: 14}, (_, i) => {
                const x = 260 + i * 36;
                const y = 120 - i * 6.2;
                return <Line points={[[x, y + 10], [x + 10, y + 20]]} stroke={'#3A2614'} lineWidth={2.5} lineCap={'round'} opacity={0.3} />;
              })}
              {/* Cicatrices en el hombro (marcas de peleas) */}
              <Path data={'M 640 150 C 652 168, 660 186, 664 206'} stroke={'#3A2614'} lineWidth={3} lineCap={'round'} opacity={0.45} />
              <Path data={'M 656 146 C 668 164, 676 182, 680 200'} stroke={'#3A2614'} lineWidth={3} lineCap={'round'} opacity={0.45} />
              <Path data={'M 672 148 C 682 162, 688 176, 690 190'} stroke={'#3A2614'} lineWidth={3} lineCap={'round'} opacity={0.4} />
              {/* Arrugas del cuello y del anca */}
              <Path data={'M 846 96 C 852 126, 856 156, 852 186'} stroke={'#3A2614'} lineWidth={3} lineCap={'round'} opacity={0.35} />
              <Path data={'M 828 110 C 832 140, 834 166, 830 192'} stroke={'#3A2614'} lineWidth={3} lineCap={'round'} opacity={0.3} />
              <Path data={'M 200 330 C 220 350, 246 360, 272 356'} stroke={'#3A2614'} lineWidth={3} lineCap={'round'} opacity={0.3} />
              {/* Línea del vientre */}
              <Path data={'M 330 350 C 420 366, 520 372, 640 382'} stroke={'#3A2614'} lineWidth={3} lineCap={'round'} opacity={0.25} />
            </Node>
          )}
          </Node></Node>
          {/* Cabeza: se mueve menos que el cuerpo y asiente un poco */}
          <Node x={880} y={160} scale={1.12} rotation={() => 1.8 * Math.sin(2 * Math.PI * 2 * fase() + 1.6)}>
            <Node x={-880} y={() => -165 + 0.55 * bob()}>
              {/* Oreja redondeada */}
              <Path fill={C.piel} data={'M 876 76 C 878 42, 898 20, 922 17 C 944 20, 954 46, 946 76 C 925 72, 900 72, 876 76 Z'} />
              <Path fill={C.orejaDentro} data={'M 889 68 C 892 45, 905 32, 921 31 C 934 36, 937 52, 934 68 Z'} />
              <Path fill={C.pielSombra} data={'M 924 18 C 944 22, 954 46, 946 76 C 940 60, 936 38, 924 18 Z'} opacity={0.6} />
              {/* Cráneo: frente ancha y hocico corto y alto */}
              <Path fill={C.piel} data={`M 848 92 C 866 52, 922 30, 974 40 C 1026 52, 1070 90, 1094 132
                C 1110 158, 1112 186, 1101 206 C 1082 226, 1042 234, 1006 232 C 976 250, 930 260, 894 252
                C 870 222, 850 154, 848 92 Z`} />
              {/* Sombras de la cabeza: frente, lomo de la nariz y nuca */}
              <Path fill={C.pielSombra} opacity={0.35} data={'M 896 66 C 940 46, 994 54, 1036 88 C 994 76, 946 74, 902 86 Z'} />
              <Path fill={C.pielSombra} opacity={0.45} data={'M 862 120 C 892 142, 920 196, 928 252 C 910 256, 898 254, 894 252 C 874 222, 860 170, 862 120 Z'} />
              <Path data={'M 1034 96 C 1056 112, 1074 128, 1088 146'} stroke={C.pielSombra} lineWidth={8} lineCap={'round'} opacity={0.5} />
              {/* Collar de pelo crema bajo la oreja, con mechones */}
              <Path fill={C.crema} data={`M 898 122 C 924 152, 946 192, 960 238 L 946 234 L 952 252 L 932 244
                L 930 262 L 912 248 C 900 212, 892 164, 898 122 Z`} />
              {/* Hocico crema, con el labio superior alto (como los felinos de colmillos largos) */}
              <Path fill={C.crema} data={`M 1010 132 C 1050 118, 1094 138, 1106 170 C 1112 194, 1100 216, 1074 228
                C 1046 238, 1010 236, 988 222 C 976 200, 980 160, 1010 132 Z`} />
              <Path fill={C.cremaSombra} data={'M 988 208 C 1020 228, 1062 230, 1094 214 C 1084 232, 1048 240, 1010 236 C 998 230, 991 220, 988 208 Z'} />
              {/* Ojo ámbar con párpado pesado */}
              <Path fill={C.oscuro} data={'M 962 112 C 976 94, 1006 92, 1024 110 C 1008 122, 980 123, 962 112 Z'} />
              <Circle size={17} fill={'#C98A35'} x={995} y={108} />
              <Circle size={8} fill={C.oscuro} x={997} y={108} />
              <Circle size={4} fill={'#FFF2D6'} x={991} y={104} />
              <Path data={'M 954 102 C 980 86, 1012 86, 1032 102'} stroke={C.pielSombra} lineWidth={8} lineCap={'round'} />
              {/* Nariz, boca y bigotes */}
              <Path fill={'#4A3020'} data={'M 1084 146 C 1100 141, 1114 152, 1112 167 C 1104 176, 1090 174, 1081 163 Z'} />
              <Path data={'M 1097 172 C 1099 184, 1097 194, 1090 200 C 1068 214, 1036 220, 1004 222'} stroke={C.oscuro} lineWidth={5} lineCap={'round'} />
              <Path data={'M 1090 200 C 1080 206, 1072 212, 1066 220'} stroke={C.oscuro} lineWidth={4} lineCap={'round'} opacity={0.7} />
              {[[1036, 172], [1052, 180], [1068, 172], [1046, 194], [1064, 196], [1080, 186]].map(([x, y]) => (
                <Circle size={4} x={x} y={y} fill={C.cremaSombra} />
              ))}
              {/* Barbilla, detrás de los sables */}
              <Path fill={C.pielSombra} data={'M 992 228 C 1004 248, 1034 256, 1064 242 C 1042 238, 1012 234, 992 228 Z'} />
              {detalles && (
                <Node>
                  <Path data={'M 968 128 C 984 134, 1000 134, 1016 128'} stroke={'#3A2614'} lineWidth={2.5} lineCap={'round'} opacity={0.4} />
                  <Path data={'M 930 80 C 944 92, 952 108, 954 126'} stroke={'#3A2614'} lineWidth={2.5} lineCap={'round'} opacity={0.35} />
                  <Path data={'M 1040 150 C 1052 160, 1060 172, 1062 186'} stroke={'#3A2614'} lineWidth={2} lineCap={'round'} opacity={0.3} />
                  {/* Bigotes */}
                  {[0, 1, 2].map(i => (
                    <Path data={`M ${1060 + i * 6} ${186 + i * 6} C ${1110 + i * 4} ${178 + i * 10}, ${1150} ${184 + i * 14}, ${1175 - i * 8} ${196 + i * 16}`}
                      stroke={'#F7EEDC'} lineWidth={2} lineCap={'round'} opacity={0.7} />
                  ))}
                </Node>
              )}
              {/* Los sables: el lejano (más oscuro) y el cercano, saliendo bajo el labio */}
              <Path fill={C.marfilSombra} data={'M 1048 222 C 1062 254, 1060 304, 1036 352 C 1040 302, 1036 260, 1024 224 Z'} />
              <Path fill={C.marfil} data={'M 1016 220 C 1034 262, 1030 324, 994 378 C 1002 322, 998 268, 986 224 Z'} />
              <Path fill={C.marfilSombra} opacity={0.8} data={'M 1016 220 C 1034 262, 1030 324, 994 378 C 1008 318, 1012 266, 1006 222 Z'} />
            </Node>
          </Node>

          {/* Patas del lado cercano (delante del cuerpo) */}
          {pata(PATAS.traseraCerca, fase, bob)}
          {pata(PATAS.delanteraCerca, fase, bob)}
          <Node x={CUELLO_X} scale={[TRONCO, 1]}><Node x={-CUELLO_X}>
          <Path fill={C.piel} data={'M 104 262 C 136 214, 214 206, 256 240 C 284 266, 276 316, 244 344 C 206 370, 150 366, 120 336 C 104 316, 98 288, 104 262 Z'} />
          <Path fill={C.pielSombra} opacity={0.35} data={'M 116 330 C 140 360, 196 372, 236 352 C 254 342, 266 326, 270 308 C 240 334, 180 344, 116 330 Z'} />
          <Path fill={C.piel} data={'M 526 234 C 540 186, 604 168, 646 198 C 674 222, 666 290, 640 338 C 618 374, 578 380, 556 358 C 536 326, 522 280, 526 234 Z'} />
          <Path fill={C.pielSombra} opacity={0.35} data={'M 536 340 C 560 372, 610 372, 640 338 C 652 320, 660 300, 662 280 C 640 318, 590 344, 536 340 Z'} />
          <Path data={'M 545 210 C 596 196, 640 232, 646 300'} stroke={C.pielSombra} lineWidth={5} lineCap={'round'} opacity={0.55} />
          <Path data={'M 132 258 C 180 232, 236 240, 262 280'} stroke={C.pielSombra} lineWidth={5} lineCap={'round'} opacity={0.55} />
          </Node></Node>
        </Node>
      </Node>
  );
  // Contorno fino: la silueta en negro, desplazada en 8 direcciones, detrás del dibujo.
  const BORDE = 2.4;
  const direcciones = Array.from({length: 8}, (_, i) => [Math.cos((i * Math.PI) / 4) * BORDE, Math.sin((i * Math.PI) / 4) * BORDE]);
  return (
    <Node x={props.x ?? 0} y={props.y ?? 0} scale={props.scale ?? 1}>
      {/* Sombra en el suelo */}
      <Circle size={() => [700 - 30 * Math.sin(2 * Math.PI * 2 * fase()), 40]} fill={'#000'} opacity={0.18} y={308} x={-20} />
      <Node opacity={0.8}>
        {direcciones.map(([dx, dy]) => (
          <Node x={dx} y={dy} filters={[brightness(0)]}>{figura(false)}</Node>
        ))}
      </Node>
      {figura(true)}
    </Node>
  );
}
