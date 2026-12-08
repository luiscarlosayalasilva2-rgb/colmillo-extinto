// Sección 12 · Despedida (661,08 a 672,24 s de la voz).
import {makeScene2D, Node, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeOutBack, linear} from '@revideo/core';
import {cuando, en, LETRA_GRUESA, NARANJA, subtitulos} from '../lib/base';
import {FondoAzul} from '../lib/fondos';
import {cajaComentario, Logo, pantallaFinal} from '../lib/graficos';

export const INICIO = 661.08;
export const FIN = 682.24; // 10 s extra de pantalla final (YouTube pide al menos 5 s)
const FIN_VOZ = 672.24;

export default makeScene2D('s12', function* (view) {
  const T = createSignal(INICIO);
  const t = (f: string) => cuando(f, INICIO);
  const logo = createRef<Node>();
  const gracias = createRef<Node>();
  const caja = cajaComentario();
  const final = pantallaFinal();
  view.add(
    <Node>
      <FondoAzul T={T} />
      <Node ref={logo} scale={0} y={-60} rotation={() => 2 * Math.sin(T() * 1.5)}><Logo tam={300} /></Node>
      <Node ref={gracias} y={180} scale={0}>
        <Txt text={'COLMILLO EXTINTO'} fontFamily={LETRA_GRUESA} fontSize={80} fill={NARANJA} />
      </Node>
      {caja.nodo}
      {final.nodo}
    </Node>,
  );
  const subs = subtitulos(view, INICIO, FIN_VOZ);

  yield* all(
    subs,
    T(FIN, FIN - INICIO, linear),
    all(logo().scale(1, 0.5, easeOutBack), gracias().scale(1, 0.5, easeOutBack)),
    en(INICIO, t('Dime en'), () => all(logo().scale(0, 0.25), gracias().scale(0, 0.25), caja.entrar())),
    en(INICIO, t('Y si quieres'), () => all(caja.nodo.opacity(0, 0.25), final.entrar())),
  );
});
