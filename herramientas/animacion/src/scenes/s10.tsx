// Sección 10 · El que más daño le hizo (599,52 a 642,26 s de la voz).
import {Circle, Line, makeScene2D, Node, Rect, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeInOutCubic, easeOutBack, easeOutCubic, linear, sequence} from '@revideo/core';
import {cuando, en, LETRA, LETRA_GRUESA, NARANJA, ROJO, subtitulos} from '../lib/base';
import {FondoAzul, Pampa, PrimerPlano} from '../lib/fondos';
import {MapaAmerica, Persona, tarjetas} from '../lib/graficos';
import {ANIMALES, avanceX, Dibujo, pisa} from '../lib/animales';
import {TiterePiezas} from '../lib/titerePiezas';

export const INICIO = 599.52;
export const FIN = 642.26;

export default makeScene2D('s10', function* (view) {
  const T = createSignal(INICIO);
  const S = ANIMALES.smilodon;
  const t = (f: string) => cuando(f, INICIO);

  // ---------- A: las cinco tarjetas y una sexta ----------
  const escenaCartas = createRef<Node>();
  const tj = tarjetas(5);
  const sexta = createRef<Rect>();
  const signo = createRef<Txt>();
  view.add(
    <Node ref={escenaCartas}>
      <FondoAzul T={T} />
      {tj.nodo}
      <Rect ref={sexta} width={330} height={460} radius={18} fill={'#1A0C0C'} stroke={ROJO} lineWidth={6} scale={0}>
        <Txt ref={signo} text={'?'} fontFamily={LETRA_GRUESA} fontSize={200} fill={ROJO} scale={() => 1 + 0.06 * Math.sin(T() * 5)} />
        <Txt text={'06'} fontFamily={LETRA_GRUESA} fontSize={40} fill={'#B07070'} y={180} />
      </Rect>
    </Node>,
  );

  // ---------- B: el mapa: desaparece, primero arriba y después abajo ----------
  const escenaMapa = createRef<Node>();
  const fecha = createRef<Node>();
  const tachaNorte = createRef<Node>();
  const tachaSur = createRef<Node>();
  const tres = [0, 1, 2].map(() => createRef<Node>());
  const humanos = createSignal(0);
  view.add(
    <Node ref={escenaMapa} opacity={0}>
      <FondoAzul T={T} />
      <Node x={-380} y={-20} scale={0.72}>
        <MapaAmerica />
        <Node ref={tachaNorte} opacity={0}><Circle size={140} fill={ROJO} opacity={0.75} x={-100} y={-220} />
          <Txt text={'✕'} fontFamily={LETRA_GRUESA} fontSize={110} fill={'white'} x={-100} y={-220} /></Node>
        <Node ref={tachaSur} opacity={0}><Circle size={140} fill={ROJO} opacity={0.75} x={170} y={400} />
          <Txt text={'✕'} fontFamily={LETRA_GRUESA} fontSize={110} fill={'white'} x={170} y={400} /></Node>
        {[0, 1, 2, 3, 4].map(i => (
          <Node opacity={() => (humanos() > i * 0.12 ? 1 : 0)}
            x={() => -260 + i * 50 + Math.min(1, humanos()) * (200 + i * 10)} y={() => -380 + Math.min(1, humanos()) * (800 + i * 30)}>
            <Persona alto={70} color={'#F2EAD8'} />
          </Node>
        ))}
      </Node>
      <Node ref={fecha} x={460} y={-360} scale={0}>
        <Txt text={'HACE ~12.000 AÑOS'} fontFamily={LETRA_GRUESA} fontSize={70} fill={NARANJA} />
      </Node>
      {[
        {txt: 'EL CLIMA CAMBIÓ', c: '#9FD3F0'},
        {txt: 'LAS PRESAS GIGANTES SE EXTINGUIERON', c: '#E2B25A'},
        {txt: 'LLEGARON LOS HUMANOS', c: ROJO},
      ].map((d, i) => (
        <Node ref={tres[i]} x={460} y={-160 + i * 160} scale={0}>
          <Rect width={760} height={120} radius={14} fill={'rgba(5,20,26,0.85)'} stroke={d.c} lineWidth={4} />
          <Txt text={`${i + 1}. ${d.txt}`} fontFamily={LETRA_GRUESA} fontSize={34} fill={d.c} width={700} textWrap textAlign={'center'} />
        </Node>
      ))}
    </Node>,
  );

  // ---------- C: tres pesas y un signo de pregunta ----------
  const escenaPesas = createRef<Node>();
  const viga = createRef<Node>();
  const pesas = [0, 1, 2].map(() => createRef<Node>());
  const duda = createRef<Txt>();
  view.add(
    <Node ref={escenaPesas} opacity={0}>
      <FondoAzul T={T} />
      <Rect width={30} height={360} fill={'#9FB7C2'} y={200} radius={10} />
      <Rect width={300} height={30} fill={'#9FB7C2'} y={380} radius={10} />
      <Node ref={viga} y={20} rotation={() => 3 * Math.sin(T() * 1.4)}>
        <Rect width={1200} height={24} radius={12} fill={'#C6D6DD'} />
        {[['CLIMA', '#9FD3F0'], ['PRESAS', '#E2B25A'], ['HUMANOS', ROJO]].map(([n, c], i) => (
          <Node ref={pesas[i]} x={-450 + i * 450} y={-90} scale={0}>
            <Rect width={260} height={150} radius={16} fill={c} />
            <Txt text={n} fontFamily={LETRA_GRUESA} fontSize={40} fill={'#0B1A22'} />
          </Node>
        ))}
      </Node>
      <Txt ref={duda} text={'?'} fontFamily={LETRA_GRUESA} fontSize={240} fill={'white'} y={-330} scale={0} />
    </Node>,
  );

  // ---------- D: pampa vacía al atardecer ----------
  const escenaVacia = createRef<Node>();
  const pasos = createSignal(0);
  const texto1 = createRef<Node>();
  const texto2 = createRef<Node>();
  view.add(
    <Node ref={escenaVacia} opacity={0}>
      <Pampa T={T} sinPajaros />
      <Rect width={1920} height={1080} fill={'#B4501E'} opacity={0.28} />
      <TiterePiezas cfg={S} fase={pasos} T={T} scale={0.7} y={pisa(S, 0.7, 440)} x={() => -800 + avanceX(S, 0.7, pasos())} />
      <PrimerPlano T={T} polvo={false} />
      <Node ref={texto1} y={-380} scale={0}>
        <Txt text={'NO PERDIÓ UNA PELEA'} fontFamily={LETRA_GRUESA} fontSize={90} fill={'white'} shadowColor={'rgba(0,0,0,0.7)'} shadowBlur={20} />
      </Node>
      <Node ref={texto2} y={-260} scale={0}>
        <Txt text={'PERDIÓ SU MUNDO'} fontFamily={LETRA_GRUESA} fontSize={110} fill={ROJO} shadowColor={'rgba(0,0,0,0.7)'} shadowBlur={20} />
      </Node>
    </Node>,
  );

  const escenas = [escenaCartas, escenaMapa, escenaPesas, escenaVacia];
  const corte = (r: typeof escenaCartas) => { for (const e of escenas) e().opacity(e === r ? 1 : 0); };
  const subs = subtitulos(view, INICIO, FIN);
  const pequeños = [
    <Dibujo n={'doedicurus'} T={T} scale={0.19} y={-20} />, <Dibujo n={'mamut-adulto'} T={T} scale={0.21} y={-20} />,
    <Dibujo n={'megaterio-de-pie'} T={T} scale={0.22} y={-20} />, <Dibujo n={'oso-de-pie'} T={T} scale={0.36} y={-20} />,
    <Dibujo n={'smilodon-caminando'} T={T} scale={0.21} y={-20} />,
  ];
  const nombres = ['GLIPTODONTE', 'MAMUT', 'PEREZOSO', 'OSO GIGANTE', 'DIENTES DE SABLE'];

  yield* all(
    subs,
    T(FIN, FIN - INICIO, linear),
    function* () {
      yield* tj.entrar(0.05);
      for (let i = 0; i < 5; i++) yield* tj.revelar(i, pequeños[i] as any, nombres[i]);
      yield* tj.salir();
      yield* sexta().scale(1, 0.45, easeOutBack);
    }(),
    en(INICIO, t('nunca se enfrentó'), () => sexta().rotation(-4, 0.1).to(4, 0.1).to(0, 0.1)),
    // El mapa.
    en(INICIO, t('Hace entre'), () => corte(escenaMapa)),
    en(INICIO, t('Hace entre'), () => fecha().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('Primero en'), () => tachaNorte().opacity(1, 0.3)),
    en(INICIO, t('Sudamérica'), () => tachaSur().opacity(1, 0.3)),
    en(INICIO, t('pasaron tres'), () => all(fecha().scale(0, 0.2), tachaNorte().opacity(0, 0.3), tachaSur().opacity(0, 0.3))),
    en(INICIO, t('El clima'), () => tres[0]().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('La mayoría'), () => tres[1]().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('recién llegados'), () => humanos(1.3, 3.5, linear)),
    en(INICIO, t('los humanos'), () => tres[2]().scale(1, 0.35, easeOutBack)),
    // Las pesas.
    en(INICIO, t('Cuánto pesó'), () => corte(escenaPesas)),
    en(INICIO, t('Cuánto pesó'), () => sequence(0.3, ...pesas.map(p => p().scale(1, 0.35, easeOutBack)))),
    en(INICIO, t('grandes debates'), () => duda().scale(1, 0.4, easeOutBack)),
    // Pampa vacía.
    en(INICIO, t('Pero sin presas'), () => corte(escenaVacia)),
    en(INICIO, t('Pero sin presas'), () => pasos((FIN - t('Pero sin presas')) / S.ciclo, FIN - t('Pero sin presas'), linear)),
    en(INICIO, t('no perdió'), () => texto1().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('Perdió su mundo'), () => texto2().scale(1, 0.4, easeOutBack)),
  );
});
