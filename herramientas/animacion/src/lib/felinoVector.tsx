// Dientes de sable en MOTION GRAPHICS PUROS: todo son formas vectoriales (nada de imágenes recortadas).
//  · Cuerpo y cabeza: formas lisas sacadas de las proporciones del dibujo (herramientas/vectorizar_animal.py).
//  · Patas: se calculan cada cuadro con articulaciones (cadera → rodilla → tobillo → pie): las rodillas SE DOBLAN.
//  · "Una forma, un contorno": la línea oscura solo rodea la silueta de afuera, nunca las uniones.
//  · "Un paso de sombra": cada capa se pinta en tono sombra y encima el tono base corrido hacia la luz
//    (arriba a la izquierda), así queda una media luna de sombra abajo a la derecha, como en el canal de referencia.
//  · Movimiento vivo: lomo que sube y baja, hombros y caderas alternados, cabeza que acompaña con retraso,
//    cola que ondula, respiración. Nada se mueve todo a la vez ni igual (principios de animación).
import {Node, Circle, Spline} from '@revideo/2d';
import {createComputed} from '@revideo/core';
import datos from '../datos/vectores/smilodon.json';

type P = [number, number];
const SUELO = 590;

export const COLORES = {
  base: '#C99B64', sombra: '#A47A4B', claro: '#F0DFC8', oscuro: '#4A3524',
  lejos: '#A07549', lejosSombra: '#7F5B37', borde: '#141C22',
};

type Pata = {
  id: string; raiz: P; l1: number; l2: number; tobillo: P; pieX: number;
  anchos: [number, number, number, number]; doblez: 1 | -1; desfase: number; lejos: boolean; pie: [number, number];
};

// Proporciones tomadas del dibujo (píxeles del dibujo de 1103 × 605, y hacia abajo).
const PATAS: Pata[] = [
  {id: 'trasera-lejos', raiz: [330, 330], l1: 128, l2: 118, tobillo: [-14, -88], pieX: 395, anchos: [150, 86, 54, 58], doblez: -1, desfase: 0.5, lejos: true, pie: [74, 36]},
  {id: 'delantera-lejos', raiz: [805, 335], l1: 108, l2: 104, tobillo: [-4, -44], pieX: 860, anchos: [118, 78, 56, 58], doblez: 1, desfase: 0.75, lejos: true, pie: [74, 36]},
  {id: 'trasera-cerca', raiz: [170, 325], l1: 135, l2: 122, tobillo: [-16, -92], pieX: 95, anchos: [175, 96, 58, 64], doblez: -1, desfase: 0.0, lejos: false, pie: [84, 40]},
  {id: 'delantera-cerca', raiz: [600, 360], l1: 110, l2: 106, tobillo: [-4, -46], pieX: 625, anchos: [135, 86, 60, 64], doblez: 1, desfase: 0.25, lejos: false, pie: [84, 40]},
];

export type Marcha = {zancada: number; apoyo: number; levanta: number};
export const MARCHA: Marcha = {zancada: 110, apoyo: 0.62, levanta: 26};
/** Lo que avanza el animal por cada paso completo (en píxeles del dibujo): así los pies no patinan. */
export const avancePorPaso = MARCHA.zancada / MARCHA.apoyo;

const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];
const len = (a: P) => Math.hypot(a[0], a[1]);
const norm = (a: P): P => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
const rot = (a: P, ang: number): P => [a[0] * Math.cos(ang) - a[1] * Math.sin(ang), a[0] * Math.sin(ang) + a[1] * Math.cos(ang)];
const suave = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));

/** Dos huesos: dónde queda la rodilla para que el pie llegue al punto pedido. */
function rodilla(a: P, b: P, l1: number, l2: number, doblez: number): P {
  const d = Math.min(len(sub(b, a)), l1 + l2 - 0.5);
  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const ang = Math.acos(Math.max(-1, Math.min(1, cosA)));
  return add(a, mul(rot(norm(sub(b, a)), doblez * ang), l1));
}

/** Contorno de una pata: una cinta que se afina por la cadena de articulaciones. */
function cinta(cadena: P[], anchos: number[]): P[] {
  const izq: P[] = [], der: P[] = [];
  cadena.forEach((p, i) => {
    const t = norm(sub(cadena[Math.min(i + 1, cadena.length - 1)], cadena[Math.max(i - 1, 0)]));
    const n: P = [-t[1], t[0]];
    izq.push(add(p, mul(n, anchos[i] / 2)));
    der.push(add(p, mul(n, -anchos[i] / 2)));
  });
  return [...izq, ...der.reverse()];
}

function elipse(c: P, rx: number, ry: number, n = 14): P[] {
  return Array.from({length: n}, (_, i) => [c[0] + rx * Math.cos((2 * Math.PI * i) / n), c[1] + ry * Math.sin((2 * Math.PI * i) / n)] as P);
}

/** Estado de todo el cuerpo en un momento: fase = pasos dados (1 = un paso completo), t = segundos. */
export function pose(fase: number, t: number, andar = 1) {
  const f = 2 * Math.PI * fase;
  // hombros y caderas suben y bajan alternados (el peso pasa de una pata a otra), con la respiración encima
  const hombro = andar * (6 * Math.sin(2 * f + 0.9)) + 1.5 * Math.sin(t * 2.2);
  const cadera = andar * (6 * Math.sin(2 * f + 0.9 + Math.PI * 0.5));
  const deformar = (p: P): P => {
    const k = Math.min(1, Math.max(0, (p[0] - 150) / 650));       // 0 = caderas, 1 = hombros
    const panza = p[1] > 280 ? 1.5 * Math.sin(t * 2.2) * ((p[1] - 280) / 120) : 0; // la panza respira
    return [p[0], p[1] - (cadera * (1 - k) + hombro * k) + panza];
  };
  const patas = PATAS.map(P => {
    const u = (((fase * andar + P.desfase) % 1) + 1) % 1;
    let x: number, y: number;
    if (u < MARCHA.apoyo) {                       // apoyado: el pie va hacia atrás al ritmo del cuerpo (no patina)
      x = P.pieX + MARCHA.zancada * (0.5 - u / MARCHA.apoyo);
      y = SUELO;
    } else {                                      // en el aire: vuelve adelante en arco
      const s = (u - MARCHA.apoyo) / (1 - MARCHA.apoyo);
      x = P.pieX - MARCHA.zancada / 2 + MARCHA.zancada * suave(s);
      y = SUELO - MARCHA.levanta * Math.sin(Math.PI * s);
    }
    if (!andar) { x = P.pieX; y = SUELO; }
    const pie: P = [x, y - P.pie[1] / 2];
    // el tobillo se inclina un poco hacia atrás al empujar y hacia adelante al llegar
    const incl = (u < MARCHA.apoyo ? (u / MARCHA.apoyo - 0.5) * 0.35 : -0.2) * andar;
    const tob = add(pie, rot(P.tobillo, incl));
    const raiz = deformar(P.raiz);
    const rod = rodilla(raiz, tob, P.l1, P.l2, P.doblez);
    const forma = cinta([raiz, rod, tob, pie], P.anchos);
    const pata = elipse([pie[0] + 10, pie[1] + 2], P.pie[0] / 2, P.pie[1] / 2);
    return {P, forma, pata};
  });
  // cabeza: acompaña los pasos con un poco de retraso y mira despacio arriba y abajo
  const cabezaRot = andar * 2.2 * Math.sin(2 * f + 0.1) + 3 * Math.sin(t * 0.7);
  const cuello = deformar([872, 200]);
  // cola corta: ondula con retraso respecto a los pasos
  const base: P = deformar([122, 238]);
  const cola: P[] = [0, 1, 2, 3].map(i => {
    const a = (-150 + 12 * Math.sin(f + 1.4 - i * 0.6) + 6 * Math.sin(t * 1.3 - i * 0.4)) * Math.PI / 180;
    return add(base, mul([Math.cos(a), Math.sin(a)], i * 34));
  });
  return {
    cuerpo: (datos.cuerpo.silueta as P[]).map(deformar),
    cuerpoClaro: datos.cuerpo.manchas.filter(m => m.tono === 'claro' && m.area > 2000).map(m => (m.puntos as P[]).map(deformar)),
    cabeza: datos.cabeza.silueta as P[],
    cabezaManchas: datos.cabeza.manchas as unknown as {tono: string; color: string; puntos: P[]}[],
    cuello, cabezaRot,
    cola: cinta(cola, [46, 40, 32, 22]),
    patas,
  };
}

type Pose = ReturnType<typeof pose>;

export function FelinoVector(props: {fase: () => number; T: () => number; andar?: () => number; x?: any; y?: any;
  scale?: any; espejo?: boolean; borde?: number; luz?: P; tinte?: (c: string) => string}) {
  const est = createComputed(() => pose(props.fase(), props.T(), props.andar ? props.andar() : 1)); // se calcula una vez por cuadro
  const B = props.borde ?? 3.2;
  const luz = props.luz ?? [-11, -12];
  const col = (c: string) => (props.tinte ? props.tinte(c) : c);
  const sp = (pts: () => P[], relleno: string, extra: any = {}) => (
    <Spline points={pts} closed smoothness={0.35} fill={relleno} {...extra} />
  );
  const linea = (pts: () => P[]) => (
    <Spline points={pts} closed smoothness={0.35} fill={COLORES.borde} stroke={COLORES.borde} lineWidth={B * 2} lineJoin={'round'} />
  );
  const cabeza = (e: () => Pose, hijos: (p: () => Pose) => any) => (
    <Node x={() => e().cuello[0]} y={() => e().cuello[1]} rotation={() => e().cabezaRot}>
      <Node x={-872} y={-200}>{hijos(e)}</Node>
    </Node>
  );
  /** "Un paso de sombra" por capa: todas las formas en tono sombra y encima las mismas en tono base, corridas hacia
   *  la luz (arriba a la izquierda) y pegadas solo donde ya hay dibujo (source-atop). Queda una media luna de sombra
   *  abajo a la derecha de la SILUETA de la capa, sin marcas en las uniones. Los detalles también van pegados encima. */
  const SA = {compositeOperation: 'source-atop'};
  const capa = (formas: (relleno: string, extra: any) => any, base: string, sombra: string, detalles?: any) => (
    <Node cache cachePadding={40}>
      {formas(col(sombra), {})}
      <Node x={luz[0]} y={luz[1]}>{formas(col(base), SA)}</Node>
      {detalles}
    </Node>
  );
  const patas = (ids: number[]) => (r: string, x: any) => (
    <Node>{ids.map(i => <Node>{sp(() => est().patas[i].forma, r, x)}{sp(() => est().patas[i].pata, r, x)}</Node>)}</Node>
  );
  const tronco = (r: string, x: any) => (
    <Node>
      {sp(() => est().cola, r, x)}
      {sp(() => est().cuerpo, r, x)}
      {cabeza(est, e => sp(() => e().cabeza, r, x))}
    </Node>
  );
  const detallesTronco = (
    <Node>
      {[0, 1, 2].map(i => sp(() => est().cuerpoClaro[i] ?? [], col(COLORES.claro), SA))}
      {cabeza(est, e => (datos.cabeza.manchas as any[]).map((m, i) => sp(() => e().cabezaManchas[i].puntos,
        col(m.tono === 'oscuro' ? COLORES.oscuro : m.color), SA)))}
    </Node>
  );
  return (
    <Node x={props.x ?? 0} y={props.y ?? 0} scale={props.scale ?? 1}>
      <Node scaleX={props.espejo ? -1 : 1}>
        <Node x={-551} y={-SUELO}>
          {/* sombra en el suelo */}
          <Circle x={500} y={SUELO + 4} size={[760, 40]} fill={'#000'} opacity={0.22} />
          {/* 1) contorno: todas las formas, gruesas y oscuras, DETRÁS de todo (solo asoma por fuera) */}
          <Node>
            {[0, 1, 2, 3].map(i => <Node>{linea(() => est().patas[i].forma)}{linea(() => est().patas[i].pata)}</Node>)}
            {linea(() => est().cola)}
            {linea(() => est().cuerpo)}
            {cabeza(est, e => linea(() => e().cabeza))}
          </Node>
          {/* 2) patas lejanas (más oscuras), 3) cola + cuerpo + cabeza, 4) patas cercanas */}
          {capa(patas([0, 1]), COLORES.lejos, COLORES.lejosSombra)}
          {capa(tronco, COLORES.base, COLORES.sombra, detallesTronco)}
          {capa(patas([2, 3]), COLORES.base, COLORES.sombra)}
        </Node>
      </Node>
    </Node>
  );
}
