// Prueba: dientes de sable como títere de piezas rígidas (sin deformar nada), en la pampa viva.
import {makeScene2D, Node, Rect, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeOutBack, linear, waitFor} from '@revideo/core';
import {Pampa, PrimerPlano} from '../lib/fondos';
import {avancePiezas, ConfigTitere, TiterePiezas} from '../lib/titerePiezas';
import info from '../datos/smilodon-piezas.json';

const DURACION = 9;
const CICLO = 1.0;
const ESCALA = 0.85;
const SMILODON: ConfigTitere = {
  carpeta: '/piezas/smilodon',
  info: info as any,
  patas: [
    {id: 'trasera-lejos', desfase: 0.5, pie: [400, 570], atras: true},
    {id: 'delantera-lejos', desfase: 0.75, pie: [868, 572], atras: true},
    {id: 'trasera-cerca', desfase: 0.0, pie: [60, 578]},
    {id: 'delantera-cerca', desfase: 0.25, pie: [612, 582]},
  ],
  zancada: 90,
  apoyo: 0.65,
  levanta: 14,
  bob: 4,
  sombraY: 285,
};

export default makeScene2D('piezas', function* (view) {
  const T = createSignal(0);
  const fase = () => T() / CICLO;
  view.add(<Node scale={() => 1 + T() * 0.008}><Pampa T={T} /></Node>);
  view.add(<TiterePiezas cfg={SMILODON} fase={fase} T={T} scale={ESCALA} y={150}
    x={() => -1200 + avancePiezas(SMILODON) * ESCALA * fase()} />);
  view.add(<PrimerPlano T={T} />);
  const resto = createRef<Txt>();
  const clave = createRef<Txt>();
  view.add(
    <Rect layout direction={'row'} gap={16} alignItems={'end'} y={455}>
      <Txt ref={resto} text={'el cazador más'} fontFamily={'Arial'} fontSize={44} fill={'white'} opacity={0} />
      <Txt ref={clave} text={'TEMIDO'} fontFamily={'Arial Black'} fontSize={64} fill={'#F6AF58'} scale={0} />
    </Rect>,
  );
  yield* all(
    T(DURACION, DURACION, linear),
    (function* () {
      yield* waitFor(1.4);
      yield* resto().opacity(1, 0.2);
      yield* waitFor(0.25);
      yield* clave().scale(1, 0.35, easeOutBack);
    })(),
  );
});
