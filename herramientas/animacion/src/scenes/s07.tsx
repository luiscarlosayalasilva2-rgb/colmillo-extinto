// Sección 7 · Número cinco: su propio reflejo (cráneos con agujero) (445,20 a 495,74 s de la voz).
import {Circle, Line, makeScene2D, Node, Path, Rect, Txt, brightness} from '@revideo/2d';
import {all, createRef, createSignal, easeInCubic, easeInOutCubic, easeOutBack, easeOutCubic, linear} from '@revideo/core';
import {AMARILLO, cuando, en, LETRA, LETRA_GRUESA, NARANJA, ROJO, subtitulos} from '../lib/base';
import {FondoAzul, FondoCafe, Pampa} from '../lib/fondos';
import {circuloMano, lista} from '../lib/graficos';
import {ANIMALES, avanceX, Dibujo, pisa} from '../lib/animales';
import {TiterePiezas} from '../lib/titerePiezas';
import {FotoReal} from '../lib/reales';

export const INICIO = 445.2;
export const FIN = 495.74;

// El agujero, en coordenadas del dibujo del cráneo (725 x 661, centro 362,330): arriba del hocico, entre los ojos.
const HX = 265 - 362;
const HY = 82 - 330;

/** Colmillo de dientes de sable (la punta abajo, en y = 0). */
function Colmillo({escala = 1}: {escala?: number}) {
  return (
    <Node scale={escala}>
      <Path data={'M -34 -330 C -40 -200, -30 -90, -6 0 C 6 -4, 20 -60, 26 -140 C 30 -220, 30 -290, 30 -330 Z'}
        fill={'#F1E2BC'} stroke={'#5A4630'} lineWidth={5} />
    </Node>
  );
}

export default makeScene2D('s07', function* (view) {
  const T = createSignal(INICIO);
  const S = ANIMALES.smilodon;
  const t = (f: string) => cuando(f, INICIO);

  // ---------- A: los dos cráneos y el agujero ----------
  const escenaCraneos = createRef<Node>();
  const camara = createRef<Node>();
  const etiqueta = createRef<Node>();
  const craneoA = createRef<Node>();
  const craneoB = createRef<Node>();
  const marcaAgujero = circuloMano(HX * 0.55, HY * 0.55, 120, 90, AMARILLO);
  const colmillo = createRef<Node>();
  const encaja = createRef<Node>();
  const pruebas = lista('¿QUÉ HIZO EL AGUJERO?', ['¿LA PATADA DE UNA PRESA?', '¿UN ACCIDENTE?'], 520, 260);
  const curado = createRef<Node>();
  const sinCurar = createRef<Node>();
  const agujero = () => (
    <Node x={HX} y={HY}>
      <Circle size={[64, 40]} fill={'#2A1608'} />
      <Circle size={[64, 40]} stroke={'#6B4424'} lineWidth={6} />
    </Node>
  );
  view.add(
    <Node ref={escenaCraneos}>
      <FondoCafe T={T} />
      <Node ref={camara}>
        <Node ref={craneoA} x={-430} y={20}>
          <Node scale={0.55}><Dibujo n={'craneo-smilodon'} T={T} mece={0.4} />{agujero()}</Node>
          {marcaAgujero.nodo}
          <Node ref={colmillo} x={HX * 0.55} y={-700} opacity={0}><Colmillo escala={0.36} /></Node>
          <Node ref={curado} y={260} opacity={0}>
            <Circle size={[120, 90]} x={HX * 0.55} y={HY * 0.55 - 260} stroke={'#7BD88F'} lineWidth={8} />
            <Txt text={'HUESO CURADO'} fontFamily={LETRA_GRUESA} fontSize={34} fill={'#7BD88F'} />
            <Txt text={'sobrevivió'} fontFamily={LETRA} fontSize={30} fill={'white'} y={44} />
          </Node>
        </Node>
        <Node ref={craneoB} x={430} y={20}>
          <Node scale={0.55}><Dibujo n={'craneo-smilodon'} T={T} mece={0.4} />{agujero()}</Node>
          <Node ref={sinCurar} y={260} opacity={0}>
            <Circle size={[120, 90]} x={HX * 0.55} y={HY * 0.55 - 260} stroke={ROJO} lineWidth={8} />
            <Txt text={'SIN CURAR'} fontFamily={LETRA_GRUESA} fontSize={34} fill={ROJO} />
          </Node>
        </Node>
      </Node>
      <Node ref={etiqueta} y={-430} scale={0}>
        <Rect width={760} height={80} radius={10} fill={'#F2EAD8'} />
        <Txt text={'SMILODON POPULATOR · ARGENTINA · 2019'} fontFamily={LETRA_GRUESA} fontSize={30} fill={'#2B2B2B'} />
      </Node>
      <Node opacity={() => (T() >= t('Probaron') ? 1 : 0)}>{pruebas.nodo}</Node>
      <Node ref={encaja} x={480} y={-80} scale={0}>
        <Txt text={'ENCAJA'} fontFamily={LETRA_GRUESA} fontSize={130} fill={'#7BD88F'} shadowColor={'rgba(0,0,0,0.6)'} shadowBlur={20} />
        <Txt text={'en tamaño y en forma'} fontFamily={LETRA} fontSize={40} fill={'white'} y={100} />
      </Node>
    </Node>,
  );

  // ---------- B: dos felinos frente a frente (silueta al atardecer) ----------
  const escenaDuelo = createRef<Node>();
  const pasosI = createSignal(0);
  const andarI = createSignal(1);
  const ESC = 0.62;
  const quien = createRef<Node>();
  const hoy = createRef<Node>();
  const foto1 = createRef<Node>();
  const foto2 = createRef<Node>();
  view.add(
    <Node ref={escenaDuelo} opacity={0}>
      <Pampa T={T} sinPajaros />
      <Rect width={1920} height={1080} fill={'#3A0E0A'} opacity={0.45} />
      <Node filters={[brightness(0.15)]}>
        <TiterePiezas cfg={S} fase={pasosI} andar={andarI} T={T} scale={ESC} y={pisa(S, ESC, 440)}
          x={() => -900 + avanceX(S, ESC, pasosI())} />
        <TiterePiezas cfg={S} fase={() => pasosI() + 0.5} andar={andarI} T={T} scale={ESC} espejo={true} y={pisa(S, ESC, 440)}
          x={() => 900 - avanceX(S, ESC, pasosI())} />
      </Node>
      <FotoReal ref={foto1} src={'/reales/jaguares-pelea-1.jpg'} ancho={1240} alto={698} T={T} desde={cuando('Hoy los jaguares', INICIO)}
        credito={'Foto: Bernard DUPONT · CC BY-SA 2.0'} y={50} rot={-1.5} opacity={0} />
      <FotoReal ref={foto2} src={'/reales/jaguares-pelea-2.jpg'} ancho={1240} alto={698} T={T} desde={cuando('Hoy los jaguares', INICIO) + 3.3}
        credito={'Foto: Bernard DUPONT · CC BY-SA 2.0'} y={50} rot={1.5} opacity={0} />
      <Node ref={quien} y={-380} scale={0}>
        <Txt text={'OTRO DIENTES DE SABLE'} fontFamily={LETRA_GRUESA} fontSize={76} fill={ROJO} shadowColor={'rgba(0,0,0,0.7)'} shadowBlur={20} />
      </Node>
      <Node ref={hoy} y={-380} scale={0}>
        <Rect width={880} height={130} radius={14} fill={'rgba(5,20,26,0.85)'} stroke={NARANJA} lineWidth={4} />
        <Txt text={'HOY TAMBIÉN PASA'} fontFamily={LETRA_GRUESA} fontSize={56} fill={'white'} y={-18} />
        <Txt text={'jaguares y pumas · territorio o pareja'} fontFamily={LETRA} fontSize={32} fill={NARANJA} y={36} />
      </Node>
    </Node>,
  );

  // ---------- C: armadura, gigante… y tus mismas armas ----------
  const escenaTres = createRef<Node>();
  const paneles = [0, 1, 2].map(() => createRef<Node>());
  const datos = [
    {n: 'doedicurus', e: 0.3, txt: 'MEDIA VUELTA', c: '#7BD88F'},
    {n: 'mamut-adulto', e: 0.33, txt: 'MEDIA VUELTA', c: '#7BD88F'},
    {n: 'smilodon-caminando', e: 0.33, txt: 'SIN SALIDA', c: ROJO},
  ];
  view.add(
    <Node ref={escenaTres} opacity={0}>
      <FondoAzul T={T} />
      {datos.map((d, i) => (
        <Node ref={paneles[i]} x={-600 + i * 600} scale={0}>
          <Rect width={540} height={560} radius={20} fill={'#0E303D'} stroke={i === 2 ? ROJO : '#3D7088'} lineWidth={5} />
          <Dibujo n={d.n} T={T} scale={d.e} y={-40} espejo={i === 2} />
          <Txt text={d.txt} fontFamily={LETRA_GRUESA} fontSize={44} fill={d.c} y={200} />
        </Node>
      ))}
    </Node>,
  );

  const escenas = [escenaCraneos, escenaDuelo, escenaTres];
  const corte = (r: typeof escenaCraneos) => { for (const e of escenas) e().opacity(e === r ? 1 : 0); };
  const subs = subtitulos(view, INICIO, FIN);

  yield* all(
    subs,
    T(FIN, FIN - INICIO, linear),
    en(INICIO, t('argentinos'), () => etiqueta().scale(1, 0.35, easeOutBack)),
    // Acercamiento al agujero del primer cráneo.
    en(INICIO, t('un agujero'), () => all(camara().scale(1.6, 0.8, easeInOutCubic), camara().position([523, 136], 0.8, easeInOutCubic),
      craneoB().opacity(0, 0.4), etiqueta().scale(0, 0.3))),
    en(INICIO, t('entre los ojos'), () => marcaAgujero.dibujar()),
    en(INICIO, t('Probaron'), () => pruebas.mostrar(0)),
    en(INICIO, t('la patada'), () => pruebas.tachar(0)),
    en(INICIO, t('un accidente'), () => all(pruebas.mostrar(1), pruebas.tachar(1))),
    // El colmillo baja y encaja.
    en(INICIO, t('Pero cuando'), () => all(pruebas.nodo.opacity(0, 0.3), marcaAgujero.borrar(), colmillo().opacity(1, 0.2))),
    en(INICIO, t('Pero cuando'), () => colmillo().y(HY * 0.55 + 8, t('encajó') - t('Pero cuando'), easeInCubic)),
    en(INICIO, t('encajó'), () => all(encaja().scale(1, 0.35, easeOutBack), camara().position([535, 136], 0.05).to([523, 136], 0.1))),
    // Otro dientes de sable.
    en(INICIO, t('La herida'), () => corte(escenaDuelo)),
    en(INICIO, t('La herida'), function* () { yield* pasosI(2.6, 2.6 * S.ciclo, linear); yield* andarI(0, 0.4); }),
    en(INICIO, t('otro dientes'), () => quien().scale(1, 0.35, easeOutBack)),
    // Uno curado, el otro no.
    en(INICIO, t('Uno de esos'), function* () {
      corte(escenaCraneos);
      encaja().scale(0); colmillo().opacity(0);
      camara().scale(1); camara().position([0, 0]); craneoB().opacity(1);
      yield* curado().opacity(1, 0.4);
    }),
    en(INICIO, t('El otro no'), () => sinCurar().opacity(1, 0.4)),
    // Hoy también pasa.
    en(INICIO, t('Hoy los jaguares'), () => { corte(escenaDuelo); quien().scale(0); }),
    en(INICIO, t('Hoy los jaguares'), () => all(hoy().scale(1, 0.35, easeOutBack), foto1().opacity(1, 0.2))),
    en(INICIO, t('Hoy los jaguares') + 3.3, () => all(foto1().opacity(0, 0.2), foto2().opacity(1, 0.2))),
    // Armadura, gigante, mismas armas.
    en(INICIO, t('Contra una armadura'), () => corte(escenaTres)),
    en(INICIO, t('Contra una armadura'), () => paneles[0]().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('Contra un gigante'), () => paneles[1]().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('Pero contra alguien'), () => paneles[2]().scale(1.08, 0.35, easeOutBack)),
    en(INICIO, t('no había'), () => all(paneles[0]().opacity(0.35, 0.3), paneles[1]().opacity(0.35, 0.3))),
  );
});
