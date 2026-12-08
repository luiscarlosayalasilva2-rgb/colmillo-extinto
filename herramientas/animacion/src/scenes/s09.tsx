// Sección 9 · No es tan simple (559,04 a 599,52 s de la voz).
import {Img, Line, makeScene2D, Node, Rect, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeOutBack, easeOutCubic, linear, sequence} from '@revideo/core';
import {cuando, en, LETRA, LETRA_GRUESA, NARANJA, ROJO, subtitulos} from '../lib/base';
import {FondoAzul, FondoCafe, Pampa, PrimerPlano} from '../lib/fondos';
import {lista} from '../lib/graficos';
import {ANIMALES, avanceX, pisa} from '../lib/animales';
import {TiterePiezas} from '../lib/titerePiezas';

export const INICIO = 559.04;
export const FIN = 599.52;
const VERDE = '#7BD88F';

export default makeScene2D('s09', function* (view) {
  const T = createSignal(INICIO);
  const S = ANIMALES.smilodon;
  const t = (f: string) => cuando(f, INICIO);

  // ---------- A: ¿cobarde? ----------
  const escenaCobarde = createRef<Node>();
  const camara = createRef<Node>();
  const cobarde = createRef<Node>();
  const raya = createRef<Line>();
  const ESC = 0.9;
  view.add(
    <Node ref={escenaCobarde}>
      <Node ref={camara}>
        <Pampa T={T} />
        <TiterePiezas cfg={S} fase={() => 0} andar={() => 0} T={T} scale={ESC} y={pisa(S, ESC, 450)} x={-60} />
      </Node>
      <PrimerPlano T={T} />
      <Node ref={cobarde} y={-360} scale={0}>
        <Txt text={'¿COBARDE?'} fontFamily={LETRA_GRUESA} fontSize={130} fill={'white'} shadowColor={'rgba(0,0,0,0.7)'} shadowBlur={20} />
        <Line ref={raya} points={[[-360, 0], [360, 0]]} stroke={ROJO} lineWidth={18} lineCap={'round'} end={0} />
      </Node>
    </Node>,
  );

  // ---------- B: los 2.100 de La Brea y sus heridas ----------
  const escenaBrea = createRef<Node>();
  const iconos = Array.from({length: 60}, () => createRef<Img>());
  const titulo = createRef<Node>();
  const heridas = lista('HERIDAS QUE SANARON', ['HUESOS ROTOS SOLDADOS', 'ESPALDAS LESIONADAS', 'CADERAS DAÑADAS'], 380, 60);
  const vivos = createRef<Node>();
  view.add(
    <Node ref={escenaBrea} opacity={0}>
      <FondoCafe T={T} />
      <Node x={-560} y={40}>
        {iconos.map((r, i) => (
          <Img ref={r} src={'/dibujos/craneo-smilodon.png'} width={72} height={66} x={(i % 6) * 84 - 210} y={Math.floor(i / 6) * 74 - 330} opacity={0} />
        ))}
      </Node>
      <Node ref={titulo} y={-440} scale={0}>
        <Txt text={'~2.100 DIENTES DE SABLE · LA BREA'} fontFamily={LETRA_GRUESA} fontSize={54} fill={NARANJA} shadowColor={'rgba(0,0,0,0.6)'} shadowBlur={16} />
      </Node>
      {heridas.nodo}
      <Node ref={vivos} x={330} y={350} scale={0}>
        <Rect width={880} height={90} radius={14} fill={'rgba(5,20,26,0.85)'} stroke={VERDE} lineWidth={4} />
        <Txt text={'SE LASTIMARON… Y SIGUIERON VIVOS'} fontFamily={LETRA_GRUESA} fontSize={34} fill={VERDE} />
      </Node>
    </Node>,
  );

  // ---------- C: dos teorías ----------
  const escenaTeorias = createRef<Node>();
  const cartaA = createRef<Node>();
  const cartaB = createRef<Node>();
  const discute = createRef<Node>();
  const carta = (ref: any, x: number, txt: string, sub: string) => (
    <Node ref={ref} x={x} y={-30} scale={0}>
      <Rect width={640} height={420} radius={20} fill={'#0E303D'} stroke={'#3D7088'} lineWidth={5} />
      <Txt text={txt} fontFamily={LETRA_GRUESA} fontSize={50} fill={'white'} y={-40} />
      <Txt text={sub} fontFamily={LETRA} fontSize={30} fill={NARANJA} y={40} width={540} textWrap textAlign={'center'} />
    </Node>
  );
  view.add(
    <Node ref={escenaTeorias} opacity={0}>
      <FondoAzul T={T} />
      {carta(cartaA, -380, '¿VIVÍA EN GRUPO?', 'otros compartían la comida con los heridos')}
      {carta(cartaB, 380, '¿AGUANTABA SOLO?', 'mucho tiempo sin comer')}
      <Node ref={discute} y={330} rotation={-6} scale={0}>
        <Rect width={640} height={110} radius={14} stroke={ROJO} lineWidth={8} />
        <Txt text={'TODAVÍA SE DISCUTE'} fontFamily={LETRA_GRUESA} fontSize={50} fill={ROJO} />
      </Node>
    </Node>,
  );

  // ---------- D: elegía sus peleas ----------
  const escenaElegia = createRef<Node>();
  const pasos = createSignal(0);
  const elegia = createRef<Node>();
  view.add(
    <Node ref={escenaElegia} opacity={0}>
      <Pampa T={T} />
      <TiterePiezas cfg={S} fase={pasos} T={T} scale={0.8} y={pisa(S, 0.8, 440)} x={() => -900 + avanceX(S, 0.8, pasos())} />
      <PrimerPlano T={T} />
      <Node ref={elegia} y={-360} scale={0}>
        <Txt text={'ELEGÍA SUS PELEAS'} fontFamily={LETRA_GRUESA} fontSize={110} fill={NARANJA} shadowColor={'rgba(0,0,0,0.7)'} shadowBlur={20} />
      </Node>
    </Node>,
  );

  const escenas = [escenaCobarde, escenaBrea, escenaTeorias, escenaElegia];
  const corte = (r: typeof escenaCobarde) => { for (const e of escenas) e().opacity(e === r ? 1 : 0); };
  const subs = subtitulos(view, INICIO, FIN);

  yield* all(
    subs,
    T(FIN, FIN - INICIO, linear),
    camara().scale(1.12, 6, linear),
    en(INICIO, t('un cobarde'), () => cobarde().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('Pero no'), () => raya().end(1, 0.3, easeOutCubic)),
    // La Brea.
    en(INICIO, t('Solo en los'), () => corte(escenaBrea)),
    en(INICIO, t('Solo en los'), () => sequence(0.04, ...iconos.map(r => r().opacity(0.9, 0.15)))),
    en(INICIO, t('2.100'), () => titulo().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('huesos rotos'), () => all(heridas.mostrar(0), heridas.marcar(0))),
    en(INICIO, t('espaldas'), () => all(heridas.mostrar(1), heridas.marcar(1))),
    en(INICIO, t('caderas'), () => all(heridas.mostrar(2), heridas.marcar(2))),
    en(INICIO, t('siguieron vivos'), () => vivos().scale(1, 0.35, easeOutBack)),
    // Dos teorías.
    en(INICIO, t('Algunos científicos'), () => corte(escenaTeorias)),
    en(INICIO, t('Algunos científicos'), () => cartaA().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('Otros creen'), () => cartaB().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('Todavía se'), () => discute().scale(1, 0.3, easeOutBack)),
    // Elegía sus peleas.
    en(INICIO, t('Así que no huía'), () => corte(escenaElegia)),
    en(INICIO, t('Así que no huía'), () => pasos((FIN - t('Así que no huía')) / S.ciclo, FIN - t('Así que no huía'), linear)),
    en(INICIO, t('Elegía sus'), () => elegia().scale(1, 0.35, easeOutBack)),
  );
});
