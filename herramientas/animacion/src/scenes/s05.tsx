// Sección 5 · Número tres: el perezoso (Megaterio) (276,94 a 368,74 s de la voz).
import {Line, makeScene2D, Node, Rect, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeInOutCubic, easeOutBack, easeOutCubic, linear} from '@revideo/core';
import {AMARILLO, cuando, en, LETRA, LETRA_GRUESA, NARANJA, ROJO, subtitulos} from '../lib/base';
import {FondoAzul, Pampa, PrimerPlano} from '../lib/fondos';
import {circuloMano, documento, numeroGrande, Persona, tarjetas} from '../lib/graficos';
import {ANIMALES, avanceX, Dibujo, pisa} from '../lib/animales';
import {TiterePiezas} from '../lib/titerePiezas';

export const INICIO = 276.94;
export const FIN = 368.74;

/** Cuchillo de cocina simple, para comparar con las garras. */
function Cuchillo({x = 0, y = 0, escala = 1, rot = 0}: {x?: number; y?: number; escala?: number; rot?: number}) {
  return (
    <Node x={x} y={y} scale={escala} rotation={rot}>
      <Line points={[[0, -14], [190, -14], [230, 6], [0, 14]]} closed fill={'#D6DEE2'} stroke={'#24323A'} lineWidth={4} />
      <Rect x={-60} width={120} height={30} radius={10} fill={'#3A2614'} stroke={'#24323A'} lineWidth={4} />
    </Node>
  );
}

export default makeScene2D('s05', function* (view) {
  const T = createSignal(INICIO);
  const MG = ANIMALES.megaterio;
  const S = ANIMALES.smilodon;
  const t = (f: string) => cuando(f, INICIO);

  // ---------- A: perezoso de hoy colgado ----------
  const escenaHoy = createRef<Node>();
  const tachado = createRef<Line>();
  view.add(
    <Node ref={escenaHoy}>
      <FondoAzul T={T} />
      <Node y={-60} rotation={() => 4 * Math.sin(T() * 1.3)}>
        <Dibujo n={'perezoso-actual'} T={T} scale={0.8} />
      </Node>
      <Txt text={'ESTE NO'} fontFamily={LETRA_GRUESA} fontSize={70} fill={'white'} y={380} />
      <Line ref={tachado} points={[[-180, 380], [180, 380]]} stroke={ROJO} lineWidth={14} lineCap={'round'} end={0} />
    </Node>,
  );

  // ---------- B: el Megaterio camina por la pampa ----------
  const escenaMeg = createRef<Node>();
  const pasosMeg = createSignal(0);
  const ESC = 0.78;
  const nombre = createRef<Node>();
  const tons = numeroGrande('4–6 TONELADAS', 'COMO UN ELEFANTE', NARANJA, -340, 110);
  view.add(
    <Node ref={escenaMeg} opacity={0}>
      <Node scale={() => 1.02 + 0.003 * (T() - INICIO)}><Pampa T={T} /></Node>
      <TiterePiezas cfg={MG} fase={pasosMeg} T={T} scale={ESC} y={pisa(MG, ESC)} x={() => -520 + avanceX(MG, ESC, pasosMeg())} />
      <PrimerPlano T={T} />
      <Node ref={nombre} y={-330} scale={0}>
        <Rect width={640} height={120} radius={14} fill={'rgba(5,20,26,0.8)'} stroke={NARANJA} lineWidth={4} />
        <Txt text={'MEGATERIO'} fontFamily={LETRA_GRUESA} fontSize={56} fill={'white'} y={-14} />
        <Txt text={'perezoso gigante de suelo'} fontFamily={LETRA} fontSize={30} fill={NARANJA} y={34} />
      </Node>
      {tons.nodo}
    </Node>,
  );

  // ---------- C: de pie, con persona y garras ----------
  const escenaPie = createRef<Node>();
  const pie = createRef<Node>();
  const garras = circuloMano(300, -170, 190, 190, ROJO);
  const cuchillo = createRef<Node>();
  view.add(
    <Node ref={escenaPie} opacity={0}>
      <Pampa T={T} sinPajaros />
      <Node ref={pie} x={60} y={40}>
        <Dibujo n={'megaterio-de-pie'} T={T} scale={0.8} sombra={250} mece={0.4} />
        {garras.nodo}
      </Node>
      <Persona alto={190} x={-560} y={360} />
      <Txt text={'TÚ'} fontFamily={LETRA_GRUESA} fontSize={28} fill={'white'} x={-560} y={400} />
      <Node ref={cuchillo} x={640} y={-330} scale={0}>
        <Cuchillo escala={1.1} />
        <Txt text={'CUCHILLO DE COCINA'} fontFamily={LETRA_GRUESA} fontSize={28} fill={'white'} y={70} />
      </Node>
      <PrimerPlano T={T} />
    </Node>,
  );

  // ---------- D: el artículo de 1996 ----------
  const escenaDoc = createRef<Node>();
  const doc = documento('MEGATHERIUM, THE STABBER', '1996 · Fariña y Blanco');
  const codo = circuloMano(0, 120, 340, 150, AMARILLO);
  const carne = createRef<Node>();
  const año2017 = createRef<Node>();
  const lento = createRef<Node>();
  view.add(
    <Node ref={escenaDoc} opacity={0}>
      <FondoAzul T={T} />
      <Node x={-380}>{doc.nodo}{codo.nodo}</Node>
      <Node ref={carne} x={460} y={-150} scale={0}>
        <Txt text={'¿COMÍA CARNE?'} fontFamily={LETRA_GRUESA} fontSize={70} fill={ROJO} />
        <Txt text={'golpes rápidos con las garras'} fontFamily={LETRA} fontSize={36} fill={'white'} y={70} />
      </Node>
      <Node ref={lento} x={460} y={-150} scale={0}>
        <Txt text={'FUERTE, PERO LENTO'} fontFamily={LETRA_GRUESA} fontSize={64} fill={NARANJA} />
        <Txt text={'para arrancar ramas, no para apuñalar'} fontFamily={LETRA} fontSize={34} fill={'white'} y={70} />
      </Node>
      <Node ref={año2017} x={460} y={160} scale={0}>
        <Rect width={620} height={150} radius={14} fill={'rgba(5,20,26,0.85)'} stroke={'#7BD88F'} lineWidth={4} />
        <Txt text={'2017 · QUÍMICA DE SUS HUESOS'} fontFamily={LETRA_GRUESA} fontSize={32} fill={'white'} y={-30} />
        <Txt text={'COMÍA PLANTAS'} fontFamily={LETRA_GRUESA} fontSize={48} fill={'#7BD88F'} y={30} />
      </Node>
    </Node>,
  );

  // ---------- E: la hipótesis: llega el perezoso y el felino suelta la presa ----------
  const escenaRobo = createRef<Node>();
  const pasosR = createSignal(0);
  const ESC_R = 0.7;
  const comiendo = createRef<Node>();
  const pasosS = createSignal(0);
  const felinoSale = createRef<Node>();
  const hipotesis = createRef<Node>();
  view.add(
    <Node ref={escenaRobo} opacity={0}>
      <Pampa T={T} sinPajaros />
      <Node ref={comiendo} x={-380} y={190}><Dibujo n={'smilodon-comiendo'} T={T} scale={0.6} sombra={200} /></Node>
      <Node ref={felinoSale} opacity={0}>
        <TiterePiezas cfg={S} fase={pasosS} T={T} scale={0.6} espejo={true} y={pisa(S, 0.6)}
          x={() => -380 - avanceX(S, 0.6, pasosS())} />
      </Node>
      <TiterePiezas cfg={MG} fase={pasosR} T={T} scale={ESC_R} espejo={true} y={pisa(MG, ESC_R)}
        x={() => 1000 - avanceX(MG, ESC_R, pasosR())} />
      <PrimerPlano T={T} />
      <Node ref={hipotesis} x={-650} y={-400} scale={0}>
        <Rect width={360} height={80} radius={12} fill={'rgba(5,20,26,0.85)'} stroke={AMARILLO} lineWidth={4} />
        <Txt text={'HIPÓTESIS'} fontFamily={LETRA_GRUESA} fontSize={40} fill={AMARILLO} />
      </Node>
    </Node>,
  );

  // ---------- F: el perezoso come hojas; el felino sigue de largo ----------
  const escenaHojas = createRef<Node>();
  const pasosF = createSignal(0);
  const ecuacion = createRef<Node>();
  const hojas = Array.from({length: 7}, (_, i) => i);
  view.add(
    <Node ref={escenaHojas} opacity={0}>
      <Pampa T={T} />
      <Node x={420} y={40}>
        <Dibujo n={'megaterio-de-pie'} T={T} scale={0.72} sombra={230} mece={0.5} />
        {hojas.map(i => (
          <Rect width={26} height={14} radius={7} fill={'#5E8C3A'} rotation={() => 40 * Math.sin(T() * 2 + i)}
            x={() => 290 + 30 * Math.sin(T() * 0.8 + i * 1.7)} y={() => -240 + ((T() * 40 + i * 60) % 420)} />
        ))}
      </Node>
      <TiterePiezas cfg={S} fase={pasosF} T={T} scale={0.42} y={pisa(S, 0.42, 470)} x={() => -1300 + avanceX(S, 0.42, pasosF())} />
      <PrimerPlano T={T} />
      <Node ref={ecuacion} x={-380} y={-360} scale={0}>
        <Rect width={760} height={110} radius={14} fill={'rgba(5,20,26,0.85)'} stroke={ROJO} lineWidth={4} />
        <Txt text={'4 TONELADAS + GARRAS = NO'} fontFamily={LETRA_GRUESA} fontSize={46} fill={'white'} />
      </Node>
    </Node>,
  );

  // ---------- G: vegetariano con mala fama + tarjetas ----------
  const escenaFama = createRef<Node>();
  const fama = createRef<Node>();
  const tj = tarjetas(5);
  view.add(
    <Node ref={escenaFama} opacity={0}>
      <FondoAzul T={T} />
      <Node ref={fama} scale={0}>
        <Dibujo n={'megaterio-de-pie'} T={T} scale={0.5} y={-120} mece={0.6} />
        <Txt text={'VEGETARIANO'} fontFamily={LETRA_GRUESA} fontSize={96} fill={'#7BD88F'} y={250} />
        <Txt text={'CON MALA FAMA'} fontFamily={LETRA_GRUESA} fontSize={64} fill={ROJO} y={350} />
      </Node>
      <Node opacity={() => (T() >= t('Pero el siguiente') ? 1 : 0)}>{tj.nodo}</Node>
    </Node>,
  );

  const destello = createRef<Rect>();
  view.add(<Rect ref={destello} width={1920} height={1080} fill={'white'} opacity={0} />);
  const escenas = [escenaHoy, escenaMeg, escenaPie, escenaDoc, escenaRobo, escenaHojas, escenaFama];
  const corte = (r: typeof escenaHoy) => { for (const e of escenas) e().opacity(e === r ? 1 : 0); };
  function* flash() { destello().opacity(0.85); yield* destello().opacity(0, 0.35); }
  const subs = subtitulos(view, INICIO, FIN);

  yield* all(
    subs,
    T(FIN, FIN - INICIO, linear),
    en(INICIO, t('tarda un día'), () => tachado().end(1, 0.4, easeOutCubic)),
    // El Megaterio de verdad.
    en(INICIO, t('Este se llamaba'), () => corte(escenaMeg)),
    en(INICIO, t('Este se llamaba'), () => pasosMeg(6.4 / MG.ciclo, 6.4, linear)),
    en(INICIO, t('Megaterio'), () => nombre().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('entre 4 y 6'), () => all(nombre().scale(0, 0.2), tons.entrar())),
    // De pie: persona y garras más largas que un cuchillo.
    en(INICIO, t('Podía pararse'), () => corte(escenaPie)),
    en(INICIO, t('Podía pararse'), () => all(pie().y(-10, 0.5, easeOutBack), flash())),
    en(INICIO, t('garras más'), () => garras.dibujar()),
    en(INICIO, t('un cuchillo'), () => cuchillo().scale(1, 0.35, easeOutBack)),
    // El artículo de 1996.
    en(INICIO, t('En 1996'), () => corte(escenaDoc)),
    en(INICIO, t('En 1996'), () => doc.entrar()),
    en(INICIO, t('Estudiaron su codo'), () => codo.dibujar()),
    en(INICIO, t('quizá comía'), () => all(codo.borrar(), carne().scale(1, 0.35, easeOutBack))),
    // La hipótesis: el perezoso le roba la comida.
    en(INICIO, t('Según esa idea'), () => corte(escenaRobo)),
    en(INICIO, t('Según esa idea'), () => all(hipotesis().scale(1, 0.35, easeOutBack), pasosR(7.6 / MG.ciclo, 7.6, linear))),
    en(INICIO, t('regalarle la comida'), function* () {
      comiendo().opacity(0);
      felinoSale().opacity(1);
      yield* pasosS(4, 4 * S.ciclo, linear);
    }),
    // La mala noticia: lento y vegetariano.
    en(INICIO, t('Ahora, la mala'), () => { corte(escenaDoc); carne().scale(0); }),
    en(INICIO, t('Otros científicos'), () => lento().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('Y en 2017'), () => año2017().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('Hoy casi todos'), () => doc.sellar()),
    // El detalle: 4 toneladas con garras no se cazan.
    en(INICIO, t('Pero aquí está'), () => corte(escenaHojas)),
    en(INICIO, t('Pero aquí está'), () => pasosF((FIN - t('Pero aquí está')) / S.ciclo * 0.8, (FIN - t('Pero aquí está')) * 0.8, linear)),
    en(INICIO, t('cuatro toneladas'), () => ecuacion().scale(1, 0.35, easeOutBack)),
    // Vegetariano con mala fama y la cuarta tarjeta.
    en(INICIO, t('El perezoso, al'), () => corte(escenaFama)),
    en(INICIO, t('vegetariano con'), () => fama().scale(1, 0.4, easeOutBack)),
    en(INICIO, t('Pero el siguiente'), function* () {
      fama().opacity(0);
      yield* tj.entrar(0.06);
      yield* tj.revelar(0, <Dibujo n={'doedicurus'} T={T} scale={0.19} y={-20} /> as any, 'GLIPTODONTE');
      yield* tj.revelar(1, <Dibujo n={'mamut-adulto'} T={T} scale={0.21} y={-20} /> as any, 'MAMUT');
      yield* tj.revelar(2, <Dibujo n={'megaterio-de-pie'} T={T} scale={0.22} y={-20} /> as any, 'PEREZOSO');
    }),
    en(INICIO, t('Y mucha'), () => tj.resaltar(3)),
  );
});
