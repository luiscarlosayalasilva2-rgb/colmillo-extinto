// Foto real enmarcada, con un acercamiento lento (nunca queda quieta). Siempre menos de 5 s en pantalla.
import {Img, Node, Rect, Txt} from '@revideo/2d';
import {LETRA} from './base';

export function FotoReal(props: {src: string; ancho: number; alto: number; T: () => number; desde: number;
  credito: string; x?: number; y?: number; ref?: any; opacity?: any; rot?: number}) {
  const zoom = () => 1 + 0.025 * Math.max(0, props.T() - props.desde);
  return (
    <Node ref={props.ref} x={props.x ?? 0} y={props.y ?? 0} opacity={props.opacity ?? 1} rotation={props.rot ?? 0}>
      <Rect width={props.ancho + 30} height={props.alto + 30} fill={'#F2EAD8'} shadowColor={'rgba(0,0,0,0.55)'} shadowBlur={30} />
      <Rect width={props.ancho} height={props.alto} clip>
        <Img src={props.src} width={props.ancho} scale={zoom} />
      </Rect>
      <Txt text={props.credito} fontFamily={LETRA} fontSize={18} fill={'rgba(255,255,255,0.8)'}
        x={props.ancho / 2 - 12} y={props.alto / 2 - 18} offsetX={1} shadowColor={'black'} shadowBlur={6} />
    </Node>
  );
}
