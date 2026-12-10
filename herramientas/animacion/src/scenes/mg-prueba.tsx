// Prueba de 6 s: dientes de sable en motion graphics puros (formas vectoriales, rodillas que se doblan, un solo contorno)
// caminando por la estepa fría con bruma.
import {makeScene2D, Node} from '@revideo/2d';
import {all, createSignal, linear} from '@revideo/core';
import {avancePorPaso, FelinoVector} from '../lib/felinoVector';
import {Estepa, PrimerPlanoFrio} from '../lib/estepa';

export default makeScene2D('mg-prueba', function* (view) {
  const DUR = 6;
  const T = createSignal(0);
  const CICLO = 1.05;                         // segundos por paso completo
  const ESC = 0.62;
  const pasos = () => T() / CICLO;
  const xGato = () => -420 + avancePorPaso * ESC * pasos();
  const camX = () => (xGato() + 420) * 0.55;  // la cámara lo sigue a medias
  view.add(
    <Node>
      <Estepa T={T} camX={camX} />
      <Node x={() => -camX() * 0.6}>
        <FelinoVector fase={pasos} T={T} x={xGato} y={330} scale={ESC} />
      </Node>
      <PrimerPlanoFrio T={T} camX={camX} />
    </Node>,
  );
  yield* all(T(DUR, DUR, linear));
});
