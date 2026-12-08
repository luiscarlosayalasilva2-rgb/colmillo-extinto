// Sección 11 · Cierre (642,26 a 661,08 s de la voz).
import {Circle, makeScene2D, Node, Rect, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeInOutCubic, easeOutBack, linear} from '@revideo/core';
import {AMARILLO, cuando, en, LETRA, LETRA_GRUESA, NARANJA, subtitulos} from '../lib/base';
import {FondoCafe, Pampa, PrimerPlano} from '../lib/fondos';
import {circuloMano} from '../lib/graficos';
import {ANIMALES, avanceX, Dibujo, pisa} from '../lib/animales';
import {TiterePiezas} from '../lib/titerePiezas';
import {FotoReal} from '../lib/reales';

export const INICIO = 642.26;
export const FIN = 661.08;
const HX = 265 - 362;
const HY = 82 - 330;

export default makeScene2D('s11', function* (view) {
  const T = createSignal(INICIO);
  const S = ANIMALES.smilodon;
  const t = (f: string) => cuando(f, INICIO);

  // ---------- A: el cráneo en el museo ----------
  const escenaMuseo = createRef<Node>();
  const camara = createRef<Node>();
  const marca = circuloMano(HX * 0.75, HY * 0.75, 140, 100, AMARILLO);
  const quien = createRef<Node>();
  const museo = createRef<Node>();
  view.add(
    <Node ref={escenaMuseo}>
      <FondoCafe T={T} />
      <Node ref={camara}>
        <Rect width={1120} height={760} fill={'#3B2A1C'} stroke={'#C9A66B'} lineWidth={16} radius={6} y={-10} />
        <Node y={-20}>
          <Node scale={0.75}>
            <Dibujo n={'craneo-smilodon'} T={T} mece={0.3} />
            <Circle size={[64, 40]} fill={'#2A1608'} x={HX} y={HY} />
          </Node>
          {marca.nodo}
        </Node>
        <Node y={320}>
          <Rect width={560} height={70} radius={6} fill={'#F2EAD8'} />
          <Txt text={'SMILODON · MUSEO'} fontFamily={LETRA_GRUESA} fontSize={30} fill={'#2B2B2B'} />
        </Node>
      </Node>
      <Node ref={museo}>
        <FondoCafe T={T} />
        <FotoReal src={'/reales/esqueleto-smilodon.jpg'} ancho={1200} alto={800} T={T} desde={INICIO}
          credito={'Foto: TheUltimateGrass · CC0'} y={10} rot={-1.5} />
        <Node y={-455}><Rect width={720} height={70} radius={10} fill={'#F2EAD8'} />
          <Txt text={'ESQUELETO EN UN MUSEO'} fontFamily={LETRA_GRUESA} fontSize={34} fill={'#2B2B2B'} /></Node>
      </Node>
      <Node ref={quien} x={560} y={-360} scale={0}>
        <Txt text={'YA SABES QUIÉN'} fontFamily={LETRA_GRUESA} fontSize={70} fill={NARANJA} shadowColor={'rgba(0,0,0,0.7)'} shadowBlur={20} />
      </Node>
    </Node>,
  );

  // ---------- B: vuelve la pampa del principio ----------
  const escenaPampa = createRef<Node>();
  const pasos = createSignal(0);
  const frase = createRef<Node>();
  view.add(
    <Node ref={escenaPampa} opacity={0}>
      <Node scale={() => 1.02 + 0.004 * (T() - INICIO)}><Pampa T={T} /></Node>
      <Rect width={1920} height={1080} fill={'#C0601E'} opacity={0.22} />
      <TiterePiezas cfg={S} fase={pasos} T={T} scale={0.9} y={pisa(S, 0.9, 440)} x={() => -1150 + avanceX(S, 0.9, pasos())} />
      <PrimerPlano T={T} />
      <Node ref={frase} y={-360} scale={0}>
        <Txt text={'SABÍA CONTRA QUIÉN'} fontFamily={LETRA_GRUESA} fontSize={84} fill={'white'} shadowColor={'rgba(0,0,0,0.7)'} shadowBlur={20} />
        <Txt text={'NO PELEAR'} fontFamily={LETRA_GRUESA} fontSize={110} fill={NARANJA} y={110} shadowColor={'rgba(0,0,0,0.7)'} shadowBlur={20} />
      </Node>
    </Node>,
  );

  const subs = subtitulos(view, INICIO, FIN);
  const objetivo: [number, number] = [-HX * 0.75 * 2.2, -(HY * 0.75 - 20) * 2.2];

  yield* all(
    subs,
    T(FIN, FIN - INICIO, linear),
    camara().scale(1.08, 3.3, linear),
    en(INICIO, INICIO + 4.2, () => museo().opacity(0, 0.25)),
    en(INICIO, t('mira entre'), () => all(camara().scale(2.2, 1, easeInOutCubic), camara().position(objetivo, 1, easeInOutCubic))),
    en(INICIO, t('agujero ovalado'), () => marca.dibujar()),
    en(INICIO, t('ya sabes'), () => quien().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('El cazador'), () => { escenaMuseo().opacity(0); escenaPampa().opacity(1); }),
    en(INICIO, t('El cazador'), () => pasos((FIN - t('El cazador')) / S.ciclo, FIN - t('El cazador'), linear)),
    en(INICIO, t('Sobrevivía sabiendo'), () => frase().scale(1, 0.4, easeOutBack)),
  );
});
