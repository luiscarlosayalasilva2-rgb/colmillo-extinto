// Sección 3 · Número uno: el tanque (gliptodonte Doedicurus) (129,58 a 201,68 s de la voz).
import {Line, makeScene2D, Node, Path, Rect, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeInOutCubic, easeOutBack, easeOutCubic, linear} from '@revideo/core';
import {AMARILLO, cuando, en, LETRA, LETRA_GRUESA, NARANJA, ROJO, subtitulos} from '../lib/base';
import {FondoAzul, FondoCafe, Pampa, PrimerPlano} from '../lib/fondos';
import {circuloMano, lista, numeroGrande, Persona, tarjetas} from '../lib/graficos';
import {ANIMALES, avanceX, Dibujo} from '../lib/animales';
import {TiterePiezas} from '../lib/titerePiezas';

export const INICIO = 129.58;
export const FIN = 201.68;

/** Silueta simple de un auto pequeño. */
function Auto({x = 0, y = 0, escala = 1}: {x?: number; y?: number; escala?: number}) {
  return (
    <Node x={x} y={y} scale={escala}>
      <Path fill={'#1B2A33'} data={'M -170 0 L -170 -40 C -160 -60, -120 -66, -90 -68 L -50 -110 L 70 -110 L 120 -66 C 160 -62, 175 -50, 175 -30 L 175 0 Z'} />
      <Rect width={64} height={64} radius={32} fill={'#0C1419'} x={-100} y={4} />
      <Rect width={64} height={64} radius={32} fill={'#0C1419'} x={110} y={4} />
    </Node>
  );
}

export default makeScene2D('s03', function* (view) {
  const T = createSignal(INICIO);
  const S = ANIMALES.smilodon;
  const t = (f: string) => cuando(f, INICIO);
  const caminaG = () => Math.sin(T() * 2 * Math.PI / 1.8); // paso lento del gliptodonte (balanceo)

  // ---------- A: llega el gliptodonte, con persona y auto para el tamaño ----------
  const escenaA = createRef<Node>();
  const camara = createRef<Node>();
  const glipto = createRef<Node>();
  const nombre = createRef<Node>();
  const escala = createRef<Node>();
  const kilos = numeroGrande('~1.500 KG', 'COMO UN AUTO PEQUEÑO', NARANJA, -360, 120);
  const cCaparazon = circuloMano(20, -60, 560, 330);
  const cMaza = circuloMano(-420, 40, 200, 200);
  const dulce = circuloMano(-445, 30, 90, 90, AMARILLO);
  view.add(
    <Node ref={escenaA}>
      <Node ref={camara}>
        <Pampa T={T} />
        <Node ref={glipto} x={-1300} y={() => 190 - 4 * Math.abs(caminaG())} rotation={() => 0.8 * caminaG()}>
          <Dibujo n={'doedicurus'} T={T} scale={0.75} sombra={230} />
          {cCaparazon.nodo}
          {cMaza.nodo}
          {dulce.nodo}
        </Node>
        <Node ref={escala} opacity={0}>
          <Persona alto={250} x={560} y={430} color={'#1B2A33'} />
          <Auto x={820} y={430} escala={0.95} />
        </Node>
      </Node>
      <PrimerPlano T={T} />
      <Node ref={nombre} y={-330} scale={0}>
        <Rect width={720} height={120} radius={14} fill={'rgba(5,20,26,0.8)'} stroke={NARANJA} lineWidth={4} />
        <Txt text={'DOEDICURUS'} fontFamily={LETRA_GRUESA} fontSize={56} fill={'white'} y={-14} />
        <Txt text={'gliptodonte · pariente de los armadillos'} fontFamily={LETRA} fontSize={30} fill={NARANJA} y={34} />
      </Node>
      {kilos.nodo}
    </Node>,
  );

  // ---------- B: el estudio de 2009 (la cola como un bate) ----------
  const escenaB = createRef<Node>();
  const bate = createRef<Node>();
  view.add(
    <Node ref={escenaB} opacity={0}>
      <FondoCafe T={T} />
      <Node y={-380}>
        <Rect width={640} height={80} radius={10} fill={'#F2EAD8'} />
        <Txt text={'2009 · CIENTÍFICOS DE URUGUAY'} fontFamily={LETRA_GRUESA} fontSize={32} fill={'#2B2B2B'} />
      </Node>
      <Node ref={bate} x={-200} y={60} rotation={-20} scale={0}>
        <Path fill={'#C08A4A'} data={'M -320 -14 L 160 -34 C 220 -36, 260 -20, 262 0 C 260 20, 220 36, 160 34 L -320 14 Z'} />
        <Rect width={40} height={44} radius={8} fill={'#6E4A26'} x={-330} />
        <Rect width={110} height={70} radius={35} stroke={AMARILLO} lineWidth={7} x={170} lineDash={[12, 8]} />
        <Txt text={'PUNTO DULCE'} fontFamily={LETRA_GRUESA} fontSize={36} fill={AMARILLO} x={170} y={-80} rotation={20} />
      </Node>
      <Node x={420} y={60}><Dibujo n={'doedicurus'} T={T} scale={0.42} espejo={true} /></Node>
    </Node>,
  );

  // ---------- C: "OJO" + para qué usaba la cola ----------
  const escenaC = createRef<Node>();
  const mito = lista('LO QUE DICEN MUCHOS VIDEOS', ['¿PARA REVENTAR DIENTES DE SABLE?'], 0, -280);
  const pelea = createRef<Node>();
  const g1 = createRef<Node>();
  const g2 = createRef<Node>();
  view.add(
    <Node ref={escenaC} opacity={0}>
      <FondoAzul T={T} />
      {mito.nodo}
      <Node ref={pelea} y={150} opacity={0}>
        <Node ref={g1} x={-420}><Dibujo n={'doedicurus'} T={T} scale={0.45} espejo={true} /></Node>
        <Node ref={g2} x={420}><Dibujo n={'doedicurus'} T={T} scale={0.45} /></Node>
        <Txt text={'PELEAS ENTRE ELLOS'} fontFamily={LETRA_GRUESA} fontSize={50} fill={NARANJA} y={230} />
      </Node>
    </Node>,
  );

  // ---------- D: el dientes de sable rodea al tanque ----------
  const escenaD = createRef<Node>();
  const pasos = createSignal(0);
  const andar = createSignal(1);
  const espejo = createSignal(false);
  const felino = createRef<Node>();
  const pregunta = createRef<Node>();
  const lata = createRef<Node>();
  const pum = createRef<Txt>();
  const x0 = createSignal(-1000);
  view.add(
    <Node ref={escenaD} opacity={0}>
      <Pampa T={T} />
      <Node x={220} y={() => 200 - 4 * Math.abs(caminaG())}><Dibujo n={'doedicurus'} T={T} scale={0.62} sombra={190} /></Node>
      <Node ref={felino} x={() => x0() + avanceX(S, 0.72, pasos())} y={140}>
        <TiterePiezas cfg={S} fase={pasos} andar={andar} T={T} scale={0.72} espejo={espejo} />
      </Node>
      <PrimerPlano T={T} />
      <Node ref={pregunta} x={-620} y={-380} scale={0}>
        <Rect width={520} height={110} radius={14} fill={'rgba(5,20,26,0.85)'} stroke={ROJO} lineWidth={4} />
        <Txt text={'¿POR DÓNDE MUERDO?'} fontFamily={LETRA_GRUESA} fontSize={46} fill={'white'} />
      </Node>
      <Node ref={lata} x={620} y={-300} scale={0}>
        <Rect width={220} height={90} radius={20} fill={'#B9C3C8'} stroke={'#5C6870'} lineWidth={6} />
        <Rect width={220} height={30} fill={'#D9534F'} y={0} />
        <Txt text={'ATÚN'} fontFamily={LETRA_GRUESA} fontSize={26} fill={'white'} />
        <Txt ref={pum} text={'¡PUM!'} fontFamily={LETRA_GRUESA} fontSize={70} fill={AMARILLO} x={-200} y={-80} scale={0} rotation={-12} />
      </Node>
    </Node>,
  );

  // ---------- E: segunda tarjeta (el gigante con trompa) ----------
  const escenaE = createRef<Node>();
  const tj = tarjetas(5);
  view.add(<Node ref={escenaE} opacity={0}><FondoAzul T={T} />{tj.nodo}</Node>);

  const escenas = [escenaA, escenaB, escenaC, escenaD, escenaE];
  const corte = (r: typeof escenaA) => { for (const e of escenas) e().opacity(e === r ? 1 : 0); };
  const subs = subtitulos(view, INICIO, FIN);

  yield* all(
    subs,
    T(FIN, FIN - INICIO, linear),
    glipto().x(-80, 4.5, easeOutCubic),
    en(INICIO, t('Se llama'), () => nombre().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('Pero es un'), () => all(nombre().scale(0, 0.2), escala().opacity(1, 0.3), camara().scale(0.85, 0.6, easeInOutCubic))),
    en(INICIO, t('1.500 kilos'), () => kilos.entrar()),
    en(INICIO, t('Todo el lomo'), () => all(kilos.salir(), escala().opacity(0, 0.2), camara().scale(1.15, 0.6, easeInOutCubic))),
    en(INICIO, t('caparazón'), () => cCaparazon.dibujar()),
    en(INICIO, t('Y al final'), () => all(cCaparazon.borrar(), camara().scale(1.8, 0.7, easeInOutCubic), camara().position([900, -300], 0.7))),
    en(INICIO, t('una maza'), () => cMaza.dibujar()),
    en(INICIO, t('2009'), () => corte(escenaB)),
    en(INICIO, t('bate de'), () => bate().scale(1, 0.4, easeOutBack)),
    en(INICIO, t('Descubrieron'), () => bate().rotation(-5, 0.5, easeOutBack)),
    en(INICIO, t('Ahora, ojo.'), () => corte(escenaC)),
    en(INICIO, t('Muchos videos'), () => mito.mostrar(0)),
    en(INICIO, t('La mayoría'), () => mito.tachar(0)),
    en(INICIO, t('pelear con'), () => all(pelea().opacity(1, 0.3), g1().x(-150, 0.5, easeOutCubic), g2().x(150, 0.5, easeOutCubic))),
    en(INICIO, t('Se han encontrado'), () => all(g1().x(-210, 0.2).to(-160, 0.3), g2().x(210, 0.2).to(160, 0.3))),
    en(INICIO, t('Pero el problema'), () => corte(escenaD)),
    en(INICIO, t('Pero el problema'), () => pasos(5, 5 * S.ciclo, linear)),
    en(INICIO, t('Por dónde'), () => pregunta().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('Imagina abrir'), () => all(pregunta().scale(0, 0.2), lata().scale(1, 0.35, easeOutBack))),
    en(INICIO, t('devuelve el golpe'), () => all(pum().scale(1, 0.25, easeOutBack), lata().rotation(-25, 0.12).to(15, 0.12).to(0, 0.2))),
    en(INICIO, t('El gliptodonte no'), function* () {
      lata().scale(0);
      espejo(true);
      andar(1);
      yield* pasos(pasos() - 4, 4 * S.ciclo, linear);
    }),
    en(INICIO, t('Pero el siguiente'), () => corte(escenaE)),
    en(INICIO, t('Pero el siguiente'), () => all(tj.entrar(0.08), tj.revelar(0, <Dibujo n={'doedicurus'} T={T} scale={0.19} y={-20} /> as any, 'GLIPTODONTE'))),
    en(INICIO, t('Era tan grande'), () => tj.revelar(1, <Dibujo n={'mamut-adulto'} T={T} scale={0.2} y={-20} /> as any, 'MAMUT')),
  );
});
