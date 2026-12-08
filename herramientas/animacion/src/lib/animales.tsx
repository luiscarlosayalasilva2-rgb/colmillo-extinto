// Registro de animales: títeres de piezas (los que caminan) y recortes quietos que respiran.
import {brightness, Circle, Img, Node} from '@revideo/2d';
import {avancePiezas, ConfigTitere, PiezasInfo} from './titerePiezas';
import smilodon from '../datos/piezas/smilodon.json';
import mamutAdulto from '../datos/piezas/mamut-adulto.json';
import mamutCria from '../datos/piezas/mamut-cria.json';
import megaterio from '../datos/piezas/megaterio-cuatro-patas.json';
import oso from '../datos/piezas/oso-caminando.json';
import lobo from '../datos/piezas/lobo-terrible.json';
import caballo from '../datos/piezas/caballo.json';
import leon from '../datos/piezas/leon.json';

const DESFASE: Record<string, number> = {'trasera-cerca': 0, 'delantera-cerca': 0.25, 'trasera-lejos': 0.5, 'delantera-lejos': 0.75};
type Extra = {zancada: number; ciclo: number; apoyo?: number; levanta?: number; bob?: number;
  pies?: Record<string, [number, number]>; atras?: string[]};

export type Animal = ConfigTitere & {ciclo: number};

function animal(carpeta: string, datos: any, e: Extra): Animal {
  const info = datos as PiezasInfo & {suelo?: number; piezas: any[]};
  const patas = info.piezas
    .map(p => ({id: p.id, desfase: DESFASE[p.id] ?? 0, pie: (e.pies?.[p.id] ?? p.pie) as [number, number],
      atras: e.atras ? e.atras.includes(p.id) : !!p.atras}))
    .sort((a, b) => Number(b.atras) - Number(a.atras));
  const suelo = info.suelo ?? info.alto - 20;
  return {
    carpeta: `/piezas/${carpeta}`, info, patas, ciclo: e.ciclo,
    zancada: e.zancada, apoyo: e.apoyo ?? 0.65, levanta: e.levanta ?? 14, bob: e.bob ?? 4,
    sombraY: suelo - info.alto / 2 - 4,
  };
}

export const ANIMALES = {
  smilodon: animal('smilodon', smilodon, {zancada: 90, ciclo: 1.0, atras: ['trasera-lejos', 'delantera-lejos'],
    pies: {'trasera-lejos': [400, 570], 'delantera-lejos': [868, 572], 'trasera-cerca': [60, 578], 'delantera-cerca': [612, 582]}}),
  mamut: animal('mamut-adulto', mamutAdulto, {zancada: 80, ciclo: 1.4, levanta: 12, bob: 3}),
  cria: animal('mamut-cria', mamutCria, {zancada: 70, ciclo: 1.1, levanta: 12, bob: 3}),
  megaterio: animal('megaterio-cuatro-patas', megaterio, {zancada: 60, ciclo: 1.6, levanta: 10, bob: 3}),
  oso: animal('oso-caminando', oso, {zancada: 85, ciclo: 1.2, levanta: 14, bob: 4}),
  lobo: animal('lobo-terrible', lobo, {zancada: 110, ciclo: 0.75, levanta: 18, bob: 5}),
  caballo: animal('caballo', caballo, {zancada: 90, ciclo: 1.0}),
  leon: animal('leon', leon, {zancada: 95, ciclo: 1.0}),
};

/** Posición x de un animal que camina: avanza exactamente lo que dan sus pasos. */
export const avanceX = (a: Animal, escala: number, fase: number) => avancePiezas(a) * escala * fase;

/** Dibujo quieto con contorno fino que respira y se mece un poco (nunca queda congelado). */
export function Recorte(props: {src: string; ancho: number; alto: number; T: () => number; x?: any; y?: any; scale?: any;
  espejo?: boolean; mece?: number; borde?: number; sombra?: number; opacity?: any; rotation?: any}) {
  const respira = () => 1 + 0.012 * Math.sin(props.T() * 2.4);
  const mece = () => (props.mece ?? 0.6) * Math.sin(props.T() * 0.9);
  const B = props.borde ?? 2.4;
  const dirs = Array.from({length: 8}, (_, i) => [Math.cos((i * Math.PI) / 4) * B, Math.sin((i * Math.PI) / 4) * B]);
  const img = (negro = false) => <Img src={negro ? props.src.replace(/\.png$/, '-negro.png') : props.src} width={props.ancho} height={props.alto} />;
  return (
    <Node x={props.x ?? 0} y={props.y ?? 0} scale={props.scale ?? 1} opacity={props.opacity ?? 1} rotation={props.rotation ?? 0}>
      {props.sombra !== undefined && <Circle size={[props.ancho * 0.6, 36]} fill={'#000'} opacity={0.18} y={props.sombra} />}
      <Node scale={() => [props.espejo ? -1 : 1, respira()]} rotation={mece} y={props.alto / 2} offsetY={1}>
        <Node y={-props.alto / 2}>
          <Node opacity={0.8}>{dirs.map(([dx, dy]) => <Node x={dx} y={dy}>{img(true)}</Node>)}</Node>
          {img()}
        </Node>
      </Node>
    </Node>
  );
}

/** Tamaños de los dibujos quietos (en public/dibujos). */
export const DIBUJOS: Record<string, [number, number]> = {
  'smilodon-caminando': [1103, 605], 'smilodon-acechando': [1106, 607], 'smilodon-atacando': [1247, 611],
  'smilodon-comiendo': [1120, 640], doedicurus: [1246, 592], 'megaterio-de-pie': [1161, 686], 'oso-de-pie': [581, 705],
  'oso-caminando': [1096, 624], 'perezoso-actual': [834, 654], elefante: [957, 601], 'craneo-smilodon': [725, 661],
  'craneo-leon': [1054, 619], 'hueso-marcas': [1099, 531], 'mamut-adulto': [1082, 644], leon: [1216, 637],
  'lobo-terrible': [1200, 626], caballo: [857, 655],
};

/** Atajo: un dibujo quieto por su nombre. */
export function Dibujo(props: {n: string; T: () => number; [k: string]: any}) {
  const [w, h] = DIBUJOS[props.n];
  return <Recorte {...props} src={`/dibujos/${props.n}.png`} ancho={w} alto={h} />;
}

/** y del centro de un títere (escala e) para que sus pies queden sobre la línea de suelo. */
export const pisa = (a: Animal, e: number, suelo = 420) => suelo - e * (a.sombraY + 4);
