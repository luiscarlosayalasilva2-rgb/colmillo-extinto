// Títere vectorial: un dibujo convertido a vectores (VTracer) que se dobla con una malla de articulaciones.
// Igual que la herramienta "Puppet" de After Effects: cada punto de cada forma sigue a los triángulos de la malla.
// La marcha es la natural de un felino: orden lateral de las patas, pies fijos en el suelo, rodillas por cinemática inversa.
import {brightness, Circle, Node, Path} from '@revideo/2d';
import {createComputed} from '@revideo/core';
import Delaunator from 'delaunator';

type V = [number, number];
export type DatosVector = {ancho: number; alto: number; formas: {f: string; s: number[][]}[]};
export type RigPata = {cadera: V; rodilla: V; pie: V; ancho: [number, number, number]; desfase: number; neutro: number; mano: V[]};
export type Rig = {
  paso: number; apoyo: number; levanta: number; x_hombros: number; x_cadera: number;
  borde: V[]; cuerpo: V[]; cabeza_pivote: V; cabeza: V[]; cola: V[]; patas: RigPata[];
};

const rot = (v: V, a: number): V => [Math.cos(a) * v[0] - Math.sin(a) * v[1], Math.sin(a) * v[0] + Math.cos(a) * v[1]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
const largo = (a: V) => Math.hypot(a[0], a[1]);

/** Avance del cuerpo por cada paso completo (para que los pies no patinen). */
export const avance = (r: Rig) => r.paso / r.apoyo;

function ik(h: V, p: V, l1: number, l2: number, signo: number): [V, V] {
  let d = sub(p, h);
  let dist = largo(d);
  const max = l1 + l2 - 1e-3;
  if (dist > max) { d = mul(d, max / dist); dist = max; p = add(h, d); }
  const ang = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist))));
  return [add(h, mul(rot(mul(d, 1 / dist), signo * ang), l1)), p];
}

/** Puntos de control: origen (dibujo quieto) y destino (pose de este instante), en el mismo orden. */
function puntos(r: Rig, fase: number, andar: number, T: number): {org: V[]; dst: V[]} {
  const org: V[] = [], dst: V[] = [];
  const agrega = (a: V, b: V) => { org.push(a); dst.push(b); };
  const hombros = 5 * andar * Math.sin(2 * Math.PI * (2 * fase + 0.25)) + 1.5 * Math.sin(T * 2.4);
  const caderaY = 5 * andar * Math.sin(2 * Math.PI * 2 * fase) + 1.5 * Math.sin(T * 2.4 + 0.5);
  const alto = (x: number) => {
    const t = Math.min(1, Math.max(0, (x - r.x_cadera) / (r.x_hombros - r.x_cadera)));
    return caderaY + (hombros - caderaY) * t;
  };
  for (const p of r.borde) agrega(p, p);
  for (const p of r.cuerpo) agrega(p, [p[0], p[1] - alto(p[0])]);
  const asiente = 0.02 * andar * Math.sin(2 * Math.PI * (2 * fase + 0.6)) + 0.012 * Math.sin(T * 0.9);
  for (const p of r.cabeza) {
    const v = add(rot(sub(p, r.cabeza_pivote), asiente), r.cabeza_pivote);
    agrega(p, [v[0], v[1] - 0.5 * hombros]);
  }
  r.cola.forEach((p, i) => agrega(p, [p[0], p[1] - caderaY + i * 5 * Math.sin(2 * Math.PI * fase + 1 + T * 1.3)]));

  for (const P of r.patas) {
    const c0 = P.cadera, k0 = P.rodilla, f0 = P.pie;
    const l1 = largo(sub(k0, c0)), l2 = largo(sub(f0, k0));
    const a = sub(f0, c0), b = sub(k0, c0);
    const signo = a[0] * b[1] - a[1] * b[0] > 0 ? -1 : 1;
    const u = (((fase + P.desfase) % 1) + 1) % 1;
    const rec = r.paso * andar;
    let pie: V, aire = 0;
    const neutro = c0[0] + P.neutro;
    if (u < r.apoyo) pie = [neutro + rec / 2 - (u / r.apoyo) * rec, f0[1]];
    else {
      const s = (u - r.apoyo) / (1 - r.apoyo);
      const e = 0.5 - 0.5 * Math.cos(Math.PI * s);
      pie = [neutro - rec / 2 + e * rec, f0[1] - r.levanta * andar * Math.sin(Math.PI * s)];
      aire = s * andar;
    }
    const c1: V = [c0[0], c0[1] - alto(c0[0])];
    const [k1, p1] = ik(c1, pie, l1, l2, signo);
    const huesos: [V, V, V, V, number, number][] = [[c0, k0, c1, k1, P.ancho[0], P.ancho[1]], [k0, f0, k1, p1, P.ancho[1], P.ancho[2]]];
    for (const [a0, b0, a1, b1, wa, wb] of huesos) {
      const d0 = mul(sub(b0, a0), 1 / largo(sub(b0, a0))), d1 = mul(sub(b1, a1), 1 / largo(sub(b1, a1)));
      const n0: V = [-d0[1], d0[0]], n1: V = [-d1[1], d1[0]];
      for (const t of [0, 0.25, 0.5, 0.75]) {
        const w = (wa + (wb - wa) * t) / 2;
        for (const s of [-1, 0, 1]) {
          agrega(add(add(a0, mul(sub(b0, a0), t)), mul(n0, s * w)), add(add(a1, mul(sub(b1, a1), t)), mul(n1, s * w)));
        }
      }
    }
    const inclina = -0.35 * Math.sin(Math.PI * aire);
    for (const m of P.mano) agrega(add(f0, m), add(p1, rot(m, inclina)));
  }
  return {org, dst};
}

/** Prepara un títere: malla fija + para cada punto del dibujo, su triángulo y sus pesos. */
export function prepararTitere(datos: DatosVector, rig: Rig) {
  const {org} = puntos(rig, 0, 0, 0);
  const tri = Delaunator.from(org).triangles;
  const nt = tri.length / 3;
  const pesos: {t: number; w: [number, number, number]}[][] = [];
  const ubicar = (x: number, y: number) => {
    let mejor = {t: 0, w: [1, 0, 0] as [number, number, number]}, mejorFuera = Infinity;
    for (let k = 0; k < nt; k++) {
      const A = org[tri[3 * k]], B = org[tri[3 * k + 1]], C = org[tri[3 * k + 2]];
      const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
      const w0 = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (y - C[1])) / den;
      const w1 = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (y - C[1])) / den;
      const w2 = 1 - w0 - w1;
      const fuera = Math.max(0, -w0) + Math.max(0, -w1) + Math.max(0, -w2);
      if (fuera === 0) return {t: k, w: [w0, w1, w2] as [number, number, number]};
      if (fuera < mejorFuera) { mejorFuera = fuera; mejor = {t: k, w: [w0, w1, w2]}; }
    }
    return mejor;
  };
  for (const f of datos.formas) for (const s of f.s) {
    const ps = [];
    for (let i = 0; i < s.length; i += 2) ps.push(ubicar(s[i], s[i + 1]));
    pesos.push(ps);
  }
  return {datos, rig, tri, pesos};
}

/** El títere dibujado: dobla todas las formas según la fase de la marcha. Con contorno fino (como ApexMorph). */
export function TitereVector(props: {titere: ReturnType<typeof prepararTitere>; fase: () => number; andar?: () => number;
  T: () => number; x?: any; y?: any; scale?: any; borde?: number; espejo?: boolean; sombraY?: number}) {
  const {datos, rig, tri, pesos} = props.titere;
  const andar = props.andar ?? (() => 1);
  const trazos = createComputed(() => {
    const {dst} = puntos(rig, props.fase(), andar(), props.T());
    let n = 0;
    return datos.formas.map(f => f.s.map(() => {
      const ps = pesos[n++];
      let d = '';
      ps.forEach((p, i) => {
        const A = dst[tri[3 * p.t]], B = dst[tri[3 * p.t + 1]], C = dst[tri[3 * p.t + 2]];
        const x = (p.w[0] * A[0] + p.w[1] * B[0] + p.w[2] * C[0]).toFixed(1);
        const y = (p.w[0] * A[1] + p.w[1] * B[1] + p.w[2] * C[1]).toFixed(1);
        d += i === 0 ? `M${x} ${y}` : (i % 3 === 1 ? `C${x} ${y}` : ` ${x} ${y}`);
      });
      return d + 'Z';
    }).join(''));
  });
  const figura = (sombra: boolean) => (
    <Node x={-datos.ancho / 2} y={-datos.alto / 2}>
      {datos.formas.map((f, i) => <Path data={() => trazos()[i]} fill={sombra ? '#000' : f.f} />)}
    </Node>
  );
  const B = props.borde ?? 2.4;
  const dirs = Array.from({length: 8}, (_, i) => [Math.cos((i * Math.PI) / 4) * B, Math.sin((i * Math.PI) / 4) * B]);
  return (
    <Node x={props.x ?? 0} y={props.y ?? 0} scale={props.scale ?? 1}>
      <Node scale={[props.espejo ? -1 : 1, 1]}>
        <Circle size={[datos.ancho * 0.62, 40]} fill={'#000'} opacity={0.18} y={props.sombraY ?? datos.alto / 2 - 18} />
        <Node opacity={0.8}>
          {dirs.map(([dx, dy]) => <Node x={dx} y={dy} filters={[brightness(0)]}>{figura(true)}</Node>)}
        </Node>
        {figura(false)}
      </Node>
    </Node>
  );
}
