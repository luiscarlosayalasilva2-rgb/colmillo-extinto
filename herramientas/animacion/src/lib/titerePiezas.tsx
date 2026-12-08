// Títere de piezas rígidas (como un títere de cartón): nada se deforma, cada pieza gira en su articulación.
// Marcha de felino: orden lateral (trasera, delantera, trasera, delantera), 65 % del paso con el pie apoyado.
// Mientras el pie está apoyado, la pata gira de adelante hacia atrás al ritmo exacto con que avanza el cuerpo,
// así el pie no patina. En el aire, la pata vuelve adelante y se levanta un poco.
import {Circle, Img, Node} from '@revideo/2d';

type V = [number, number];
export type PiezaInfo = {id: string; caja: [number, number, number, number]; pivote: V};
export type PiezasInfo = {ancho: number; alto: number; piezas: PiezaInfo[]};
export type PataTitere = {id: string; desfase: number; pie: V; atras?: boolean};
export type ConfigTitere = {
  carpeta: string; // ruta pública de las PNG (ej. '/piezas/smilodon')
  info: PiezasInfo;
  patas: PataTitere[]; // en orden de dibujo: primero las de atrás
  zancada: number; // cuánto recorre un pie apoyado (px del dibujo)
  apoyo: number;
  levanta: number;
  bob: number;
  sombraY: number;
};

export const avancePiezas = (c: ConfigTitere) => c.zancada / c.apoyo;

function angulo(c: ConfigTitere, P: PataTitere, piv: V, fase: number, andar: number) {
  const L = Math.hypot(P.pie[0] - piv[0], P.pie[1] - piv[1]);
  const A = Math.asin(Math.min(0.9, c.zancada / 2 / L)) * andar; // giro máximo para recorrer media zancada
  const u = (((fase + P.desfase) % 1) + 1) % 1;
  if (u < c.apoyo) {
    const s = u / c.apoyo; // de adelante (+A) hacia atrás (-A), con avance lineal del pie
    const x = Math.sin(A) * (1 - 2 * s);
    return {rot: (-Math.asin(x) * 180) / Math.PI, alza: 0};
  }
  const s = (u - c.apoyo) / (1 - c.apoyo);
  const e = 0.5 - 0.5 * Math.cos(Math.PI * s);
  const x = Math.sin(A) * (-1 + 2 * e);
  return {rot: (-Math.asin(x) * 180) / Math.PI, alza: c.levanta * andar * Math.sin(Math.PI * s)};
}

export function TiterePiezas(props: {cfg: ConfigTitere; fase: () => number; T: () => number; andar?: () => number;
  x?: any; y?: any; scale?: any; espejo?: boolean | (() => boolean); borde?: number}) {
  const c = props.cfg;
  const andar = props.andar ?? (() => 1);
  const {ancho, alto} = c.info;
  const pieza = (id: string) => c.info.piezas.find(p => p.id === id)!;
  const imagen = (id: string, piv: V, negro: boolean) => {
    const p = pieza(id);
    const [x0, y0, x1, y1] = p.caja;
    return <Img src={`${c.carpeta}/${id}${negro ? '-negro' : ''}.png`} width={x1 - x0} height={y1 - y0} x={(x0 + x1) / 2 - piv[0]} y={(y0 + y1) / 2 - piv[1]} />;
  };
  const pata = (P: PataTitere, negro: boolean) => {
    const piv = pieza(P.id).pivote;
    const estado = () => angulo(c, P, piv, props.fase(), andar());
    return (
      <Node x={piv[0]} y={() => piv[1] - estado().alza} rotation={() => estado().rot}>
        {imagen(P.id, piv, negro)}
      </Node>
    );
  };
  const bob = () => c.bob * andar() * Math.sin(2 * Math.PI * 2 * props.fase());
  const respira = () => 1 + 0.01 * Math.sin(props.T() * 2.4);
  const traseras = c.patas.filter(p => p.atras);
  const delanteras = c.patas.filter(p => !p.atras);
  const figura = (negro = false) => (
    <Node x={-ancho / 2} y={-alto / 2}>
      <Node y={() => -bob()}>
        {traseras.map(P => pata(P, negro))}
        <Node x={ancho / 2} y={alto * 0.65} scale={() => [1, respira()]}>
          <Img src={`${c.carpeta}/cuerpo${negro ? '-negro' : ''}.png`} width={ancho} height={alto} y={-alto * 0.15} />
        </Node>
        {delanteras.map(P => pata(P, negro))}
      </Node>
    </Node>
  );
  const B = props.borde ?? 2.4;
  const dirs = Array.from({length: 8}, (_, i) => [Math.cos((i * Math.PI) / 4) * B, Math.sin((i * Math.PI) / 4) * B]);
  return (
    <Node x={props.x ?? 0} y={props.y ?? 0} scale={props.scale ?? 1}>
      <Node scale={() => [(typeof props.espejo === 'function' ? props.espejo() : props.espejo) ? -1 : 1, 1]}>
        <Circle size={[ancho * 0.62, 40]} fill={'#000'} opacity={0.18} y={c.sombraY} />
        <Node opacity={0.8}>
          {dirs.map(([dx, dy]) => <Node x={dx} y={dy}>{figura(true)}</Node>)}
        </Node>
        {figura()}
      </Node>
    </Node>
  );
}
