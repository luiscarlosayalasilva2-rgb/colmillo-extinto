// Sección 2 · Lo que tú pensabas + el secreto de la mordida (37,72 a 129,58 s de la voz).
import {Line, makeScene2D, Node, Rect, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeInOutCubic, easeOutBack, easeOutCubic, linear, sequence} from '@revideo/core';
import {AMARILLO, cuando, en, LETRA, LETRA_GRUESA, NARANJA, ROJO, subtitulos} from '../lib/base';
import {FondoAzul, FondoCafe, Pampa, PrimerPlano} from '../lib/fondos';
import {barras, circuloMano, lista, numeroGrande, tarjetas} from '../lib/graficos';
import {ANIMALES, avanceX, Dibujo} from '../lib/animales';
import {TiterePiezas} from '../lib/titerePiezas';

export const INICIO = 37.72;
export const FIN = 129.58;

export default makeScene2D('s02', function* (view) {
  const T = createSignal(INICIO);
  const L = ANIMALES.lobo;
  const pasosLobo = createSignal(0);
  const t = (f: string) => cuando(f, INICIO);

  // ---------- A: manada de lobos terribles en la pampa ----------
  const escenaLobos = createRef<Node>();
  const etiqueta = createRef<Node>();
  const lobos = [[-850, 170, 0.62, 0], [-1200, 120, 0.5, 0.37], [-1500, 210, 0.7, 0.71]] as const;
  view.add(
    <Node ref={escenaLobos}>
      <Node scale={() => 1.02 + 0.004 * (T() - INICIO)}><Pampa T={T} /></Node>
      {lobos.map(([x, y, e, d]) => (
        <TiterePiezas cfg={L} fase={() => pasosLobo() + d} T={T} scale={e} y={y}
          x={() => x + avanceX(L, e, pasosLobo())} />
      ))}
      <PrimerPlano T={T} />
      <Node ref={etiqueta} y={-330} scale={0}>
        <Rect width={560} height={110} radius={14} fill={'rgba(5,20,26,0.8)'} stroke={NARANJA} lineWidth={4} />
        <Txt text={'LOBO TERRIBLE ~60 KG'} fontFamily={LETRA_GRUESA} fontSize={44} fill={'white'} />
      </Node>
    </Node>,
  );

  // ---------- B: los pozos de brea ----------
  const escenaBrea = createRef<Node>();
  const textoBrea = createRef<Node>();
  view.add(
    <Node ref={escenaBrea} opacity={0}>
      <FondoCafe T={T} />
      <Dibujo n={'hueso-marcas'} T={T} scale={0.55} y={60} mece={1.5} />
      <Node ref={textoBrea} y={-330} scale={0}>
        <Txt text={'POZOS DE BREA · LOS ÁNGELES'} fontFamily={LETRA_GRUESA} fontSize={50} fill={NARANJA} />
        <Txt text={'miles de huesos de los dos'} fontFamily={LETRA} fontSize={40} fill={'white'} y={64} />
      </Node>
    </Node>,
  );

  // ---------- C: barras de peso ----------
  const escenaPeso = createRef<Node>();
  const peso = barras([
    {etiqueta: 'LOBO TERRIBLE', valor: 0.24, color: '#9FB7C2', texto: '~60 KG'},
    {etiqueta: 'DIENTES DE SABLE', valor: 1, color: NARANJA, texto: '~250 KG'},
  ], -40, 1000);
  view.add(<Node ref={escenaPeso} opacity={0}><FondoAzul T={T} />{peso.nodo}</Node>);

  // ---------- D/E: lo que todos piensan + para entrar en la lista ----------
  const escenaLista = createRef<Node>();
  const piensan = lista('LO QUE TODOS PIENSAN', ['¿LOBOS TERRIBLES?', '¿HUMANOS?'], -420, -40);
  const regla = lista('PARA ENTRAR EN LA LISTA', ['SOLTAR UNA PRESA', 'CAMBIAR DE CAMINO', 'PAGAR CON UN COLMILLO'], 480, -40);
  view.add(<Node ref={escenaLista} opacity={0}><FondoAzul T={T} />{piensan.nodo}{regla.nodo}</Node>);

  // ---------- F: cráneos y mordida ----------
  const escenaCraneos = createRef<Node>();
  const craneos = createRef<Node>();
  const estudio = createRef<Node>();
  const mordida = barras([
    {etiqueta: 'LEÓN', valor: 1, color: '#E2B25A', texto: '100 %'},
    {etiqueta: 'DIENTES DE SABLE', valor: 0.33, color: ROJO, texto: '~33 %'},
  ], 290, 900);
  view.add(
    <Node ref={escenaCraneos} opacity={0}>
      <FondoCafe T={T} />
      <Node ref={craneos} y={-150}>
        <Dibujo n={'craneo-smilodon'} T={T} scale={0.5} x={-360} espejo={true} mece={0.8} />
        <Dibujo n={'craneo-leon'} T={T} scale={0.42} x={380} mece={0.8} />
        <Txt text={'DIENTES DE SABLE'} fontFamily={LETRA_GRUESA} fontSize={32} fill={'white'} x={-360} y={200} />
        <Txt text={'LEÓN'} fontFamily={LETRA_GRUESA} fontSize={32} fill={'white'} x={380} y={200} />
      </Node>
      <Node ref={estudio} y={-470} scale={0}>
        <Rect width={600} height={70} radius={10} fill={'#F2EAD8'} />
        <Txt text={'2007 · CRÁNEO EN LA COMPUTADORA'} fontFamily={LETRA_GRUESA} fontSize={28} fill={'#2B2B2B'} />
      </Node>
      <Node opacity={() => (T() >= t('Resultado:') ? 1 : 0)}>{mordida.nodo}</Node>
    </Node>,
  );

  // ---------- G: el ataque (brazos y cuello) ----------
  const escenaAtaque = createRef<Node>();
  const felino = createRef<Node>();
  const presa = createRef<Node>();
  const cuello = circuloMano(250, -40, 200, 200, ROJO);
  const flechaBrazos = createRef<Node>();
  view.add(
    <Node ref={escenaAtaque} opacity={0}>
      <Pampa T={T} sinPajaros />
      <Node ref={presa} x={300} y={160}><Dibujo n={'caballo'} T={T} scale={0.62} espejo={true} sombra={210} /></Node>
      <Node ref={felino} x={-900} y={140}><Dibujo n={'smilodon-atacando'} T={T} scale={0.62} /></Node>
      {cuello.nodo}
      <Node ref={flechaBrazos} opacity={0}>
        <Txt text={'LOS BRAZOS'} fontFamily={LETRA_GRUESA} fontSize={54} fill={NARANJA} x={-330} y={-330} />
        <Line points={[[-330, -290], [-120, -60]]} stroke={NARANJA} lineWidth={8} endArrow arrowSize={22} />
      </Node>
      <PrimerPlano T={T} />
    </Node>,
  );

  // ---------- H: el colmillo que se raja ----------
  const escenaColmillo = createRef<Node>();
  const zoomCraneo = createRef<Node>();
  const grieta = createRef<Line>();
  const tres = numeroGrande('3×', 'MÁS DIENTES ROTOS QUE LOS CARNÍVOROS DE HOY', ROJO, 300, 150);
  view.add(
    <Node ref={escenaColmillo} opacity={0}>
      <FondoCafe T={T} />
      <Node ref={zoomCraneo} scale={1.1} x={150} y={-120}>
        <Dibujo n={'craneo-smilodon'} T={T} scale={1} mece={0.5} />
        <Line ref={grieta} points={[[-170, 120], [-150, 160], [-175, 195], [-148, 240], [-165, 280]]}
          stroke={'#2A1A10'} lineWidth={8} lineCap={'round'} end={0} />
      </Node>
      {tres.nodo}
    </Node>,
  );

  // ---------- J/K: la regla y la primera tarjeta ----------
  const escenaRegla = createRef<Node>();
  const textoRegla = createRef<Node>();
  const tj = tarjetas(5);
  const glipto = <Dibujo n={'doedicurus'} T={T} scale={0.19} y={-20} />;
  view.add(
    <Node ref={escenaRegla} opacity={0}>
      <FondoAzul T={T} />
      <Node ref={textoRegla} y={-60} scale={0}>
        <Txt text={'SI NO LO PUEDO SUJETAR,'} fontFamily={LETRA_GRUESA} fontSize={84} fill={'white'} y={-60} />
        <Txt text={'NO LO TOCO'} fontFamily={LETRA_GRUESA} fontSize={110} fill={NARANJA} y={60} />
      </Node>
      <Node opacity={() => (T() >= t('Y el primero') ? 1 : 0)}>{tj.nodo}</Node>
    </Node>,
  );

  const escenas = [escenaLobos, escenaBrea, escenaPeso, escenaLista, escenaCraneos, escenaAtaque, escenaColmillo, escenaRegla];
  const corte = (r: typeof escenaLobos) => { for (const e of escenas) e().opacity(e === r ? 1 : 0); };
  const subs = subtitulos(view, INICIO, FIN);

  yield* all(
    subs,
    T(FIN, FIN - INICIO, linear),
    pasosLobo((FIN - INICIO) / L.ciclo, FIN - INICIO, linear),
    en(INICIO, t('lobo terrible.'), () => etiqueta().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('En los pozos'), () => corte(escenaBrea)),
    en(INICIO, t('En los pozos'), () => textoBrea().scale(1, 0.4, easeOutBack)),
    en(INICIO, t('Pero un lobo'), () => corte(escenaPeso)),
    en(INICIO, t('60 kilos'), () => peso.llenar(0.4)),
    en(INICIO, t('De ahí a'), () => { corte(escenaLista); }),
    en(INICIO, t('De ahí a'), () => piensan.mostrar(0)),
    en(INICIO, t('hacerlo huir'), () => piensan.tachar(0)),
    en(INICIO, t('Otros dicen'), () => piensan.mostrar(1)),
    en(INICIO, t('A ellos'), () => piensan.tachar(1)),
    en(INICIO, t('Así que, para'), () => regla.mostrar(0)),
    en(INICIO, t('suelte una presa'), () => regla.marcar(0)),
    en(INICIO, t('cambie de camino'), () => all(regla.mostrar(1), regla.marcar(1))),
    en(INICIO, t('pague con un'), () => all(regla.mostrar(2), regla.marcar(2))),
    en(INICIO, t('Y para entender'), () => corte(escenaCraneos)),
    en(INICIO, t('2007'), () => estudio().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('Resultado:'), () => mordida.llenar(0.5)),
    en(INICIO, t('Su arma de verdad'), () => corte(escenaAtaque)),
    en(INICIO, t('los brazos.'), () => flechaBrazos().opacity(1, 0.3)),
    en(INICIO, t('Primero derribaba'), () => all(
      felino().x(60, 0.6, easeOutCubic), felino().y(80, 0.3).to(140, 0.3),
      presa().rotation(70, 0.7, easeInOutCubic), presa().y(260, 0.7, easeInOutCubic),
    )),
    en(INICIO, t('Solo entonces'), () => { flechaBrazos().opacity(0); }),
    en(INICIO, t('en el cuello'), () => cuello.dibujar()),
    en(INICIO, t('Y esos colmillos'), () => corte(escenaColmillo)),
    en(INICIO, t('se rompían.'), () => grieta().end(1, 0.6, easeOutCubic)),
    en(INICIO, t('tres veces'), () => tres.entrar()),
    en(INICIO, t('tres veces'), () => zoomCraneo().scale(1.35, 6, linear)),
    en(INICIO, t('Así que su regla'), () => corte(escenaRegla)),
    en(INICIO, t('Así que su regla'), () => textoRegla().scale(1, 0.4, easeOutBack)),
    en(INICIO, t('Y el primero'), () => all(textoRegla().scale(0, 0.25), tj.entrar(0.1))),
    en(INICIO, t('imposible de'), () => tj.revelar(0, glipto as any, 'GLIPTODONTE')),
  );
});
