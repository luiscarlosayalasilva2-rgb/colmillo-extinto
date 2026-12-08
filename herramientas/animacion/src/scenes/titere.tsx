// Prueba: dientes de sable vectorial (dibujo de IA convertido con VTracer) caminando como títere, en la pampa viva.
import {makeScene2D, Node, Rect, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeOutBack, linear, waitFor} from '@revideo/core';
import {Pampa, PrimerPlano} from '../lib/fondos';
import {avance, prepararTitere, TitereVector} from '../lib/titereVector';
import datos from '../datos/smilodon-vector.json';
import rig from '../datos/smilodon-rig.json';

const DURACION = 9;
const CICLO = 1.05; // segundos por paso
const ESCALA = 0.85;

export default makeScene2D('titere', function* (view) {
  const T = createSignal(0);
  const fase = () => T() / CICLO;
  const titere = prepararTitere(datos as any, rig as any);
  view.add(<Node scale={() => 1 + T() * 0.008}><Pampa T={T} /></Node>);
  view.add(
    <TitereVector titere={titere} fase={fase} T={T} scale={ESCALA} y={150}
      x={() => -1450 + avance(rig as any) * ESCALA * fase()} />,
  );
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
