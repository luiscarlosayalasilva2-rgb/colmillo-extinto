// Sección 6 · Número cuatro: el oso más grande (Arctotherium) (368,74 a 445,20 s de la voz).
import {Circle, Line, makeScene2D, Node, Rect, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeInOutCubic, easeOutBack, easeOutCubic, linear, sequence} from '@revideo/core';
import {AMARILLO, cuando, en, LETRA, LETRA_GRUESA, NARANJA, ROJO, subtitulos} from '../lib/base';
import {FondoAzul, FondoCafe, Pampa, PrimerPlano} from '../lib/fondos';
import {balanza, barras, circuloMano, numeroGrande, Persona, tarjetas} from '../lib/graficos';
import {ANIMALES, avanceX, Dibujo, pisa} from '../lib/animales';
import {TiterePiezas} from '../lib/titerePiezas';

export const INICIO = 368.74;
export const FIN = 445.2;

export default makeScene2D('s06', function* (view) {
  const T = createSignal(INICIO);
  const O = ANIMALES.oso;
  const t = (f: string) => cuando(f, INICIO);

  // ---------- A: viaje al pasado (capas de roca que suben) ----------
  const escenaRoca = createRef<Node>();
  const baja = createSignal(0);
  const colores = ['#6B4A2E', '#8A6440', '#5C3F27', '#A07A4E', '#4E3521', '#7D5A39', '#93704A', '#5A3E26'];
  const textoTiempo = createRef<Node>();
  const textoLugar = createRef<Node>();
  view.add(
    <Node ref={escenaRoca}>
      <Rect width={1920} height={1080} fill={'#2A1A10'} />
      <Node y={() => -baja() * 1400}>
        {Array.from({length: 24}, (_, i) => (
          <Rect width={2200} height={90 + (i * 37) % 70} y={-500 + i * 110} fill={colores[i % colores.length]}
            rotation={((i * 13) % 5) - 2} />
        ))}
        {Array.from({length: 18}, (_, i) => (
          <Circle size={20 + (i * 17) % 30} fill={'#C9B48E'} opacity={0.5} x={-850 + (i * 397) % 1700} y={-300 + i * 140} />
        ))}
      </Node>
      <Node ref={textoTiempo} y={-80} scale={0}>
        <Txt text={'HACE'} fontFamily={LETRA} fontSize={56} fill={'white'} y={-110} />
        <Txt text={'1.000.000 – 500.000'} fontFamily={LETRA_GRUESA} fontSize={110} fill={NARANJA} shadowColor={'rgba(0,0,0,0.6)'} shadowBlur={20} />
        <Txt text={'AÑOS'} fontFamily={LETRA_GRUESA} fontSize={64} fill={'white'} y={100} />
      </Node>
      <Node ref={textoLugar} y={330} scale={0}>
        <Rect width={760} height={90} radius={14} fill={'rgba(5,20,26,0.85)'} stroke={NARANJA} lineWidth={4} />
        <Txt text={'PROVINCIA DE BUENOS AIRES'} fontFamily={LETRA_GRUESA} fontSize={44} fill={'white'} />
      </Node>
    </Node>,
  );

  // ---------- B: el oso camina; nombre y estudio de 2011 ----------
  const escenaOso = createRef<Node>();
  const pasosO = createSignal(0);
  const ESC = 0.8;
  const nombre = createRef<Node>();
  const estudio = createRef<Node>();
  view.add(
    <Node ref={escenaOso} opacity={0}>
      <Node scale={() => 1.02 + 0.003 * (T() - INICIO)}><Pampa T={T} /></Node>
      <TiterePiezas cfg={O} fase={pasosO} T={T} scale={ESC} y={pisa(O, ESC)} x={() => -700 + avanceX(O, ESC, pasosO())} />
      <PrimerPlano T={T} />
      <Node ref={nombre} y={-330} scale={0}>
        <Rect width={820} height={120} radius={14} fill={'rgba(5,20,26,0.8)'} stroke={NARANJA} lineWidth={4} />
        <Txt text={'ARCTOTHERIUM ANGUSTIDENS'} fontFamily={LETRA_GRUESA} fontSize={48} fill={'white'} y={-14} />
        <Txt text={'oso de cara corta'} fontFamily={LETRA} fontSize={30} fill={NARANJA} y={34} />
      </Node>
      <Node ref={estudio} y={-470} scale={0}>
        <Rect width={620} height={70} radius={10} fill={'#F2EAD8'} />
        <Txt text={'2011 · HUESOS DE UN MACHO VIEJO'} fontFamily={LETRA_GRUESA} fontSize={28} fill={'#2B2B2B'} />
      </Node>
    </Node>,
  );

  // ---------- C: de pie junto a una persona ----------
  const escenaPie = createRef<Node>();
  const osoPie = createRef<Node>();
  const kilos = numeroGrande('~1.600 KG', '3,4 METROS DE PIE', NARANJA, -360, 110);
  view.add(
    <Node ref={escenaPie} opacity={0}>
      <Pampa T={T} sinPajaros />
      <Node ref={osoPie} x={220} y={420} scale={0.9}>
        <Dibujo n={'oso-de-pie'} T={T} scale={0.76} y={-268} sombra={345} mece={0.5} />
      </Node>
      <Persona alto={265} x={-250} y={420} />
      <Txt text={'1,70 M'} fontFamily={LETRA_GRUESA} fontSize={28} fill={'white'} x={-250} y={460} />
      <PrimerPlano T={T} />
      {kilos.nodo}
    </Node>,
  );

  // ---------- D: barras oso vs dientes de sable de esa época ----------
  const escenaBarras = createRef<Node>();
  const comp = barras([
    {etiqueta: 'OSO GIGANTE', valor: 1, color: '#8A5A3A', texto: '~1.600 KG'},
    {etiqueta: 'DIENTES DE SABLE DE ESA ÉPOCA', valor: 0.13, color: NARANJA},
  ], -20, 1000);
  view.add(<Node ref={escenaBarras} opacity={0}><FondoAzul T={T} />{comp.nodo}</Node>);

  // ---------- E: la escena: el felino come y el oso sigue el olor ----------
  const escenaOlor = createRef<Node>();
  const pasosE = createSignal(0);
  const ESC_E = 0.62;
  const olor = createRef<Node>();
  const recreada = createRef<Node>();
  const comiendo = createRef<Node>();
  view.add(
    <Node ref={escenaOlor} opacity={0}>
      <Pampa T={T} sinPajaros />
      <Node ref={comiendo} x={-420} y={200}><Dibujo n={'smilodon-comiendo'} T={T} scale={0.5} sombra={170} /></Node>
      <Node ref={olor} opacity={0}>
        {[0, 1, 2].map(i => (
          <Line points={() => Array.from({length: 14}, (_, k) => [-250 + k * 60, 140 - i * 40 + 18 * Math.sin(k * 0.9 - T() * 3 + i)] as [number, number])}
            stroke={'#C24A3A'} lineWidth={6} lineCap={'round'} opacity={0.55} lineDash={[24, 18]} lineDashOffset={() => -T() * 60} />
        ))}
      </Node>
      <TiterePiezas cfg={O} fase={pasosE} T={T} scale={ESC_E} espejo={true} y={pisa(O, ESC_E)}
        x={() => 1200 - avanceX(O, ESC_E, pasosE())} />
      <PrimerPlano T={T} />
      <Node ref={recreada} x={-620} y={-400} scale={0}>
        <Rect width={480} height={80} radius={12} fill={'rgba(5,20,26,0.85)'} stroke={AMARILLO} lineWidth={4} />
        <Txt text={'ESCENA RECREADA'} fontFamily={LETRA_GRUESA} fontSize={40} fill={AMARILLO} />
      </Node>
    </Node>,
  );

  // ---------- F: ¿comía carne? ----------
  const escenaDieta = createRef<Node>();
  const dieta = createRef<Node>();
  const dientes = circuloMano(-150, -30, 260, 200, AMARILLO);
  const ladron = createRef<Node>();
  view.add(
    <Node ref={escenaDieta} opacity={0}>
      <FondoCafe T={T} />
      <Node y={80}><Dibujo n={'hueso-marcas'} T={T} scale={0.6} mece={1.2} />{dientes.nodo}</Node>
      <Node ref={dieta} y={-380} scale={0}>
        <Txt text={'SU DIETA: MUCHA CARNE'} fontFamily={LETRA_GRUESA} fontSize={70} fill={ROJO} shadowColor={'rgba(0,0,0,0.6)'} shadowBlur={20} />
      </Node>
      <Node ref={ladron} y={380} scale={0}>
        <Rect width={660} height={100} radius={14} fill={'rgba(5,20,26,0.85)'} stroke={NARANJA} lineWidth={4} />
        <Txt text={'¿LADRÓN DE PRESAS?'} fontFamily={LETRA_GRUESA} fontSize={52} fill={NARANJA} />
      </Node>
    </Node>,
  );

  // ---------- G: la balanza del felino ----------
  const escenaBal = createRef<Node>();
  const bal = balanza('LA CENA', 'TUS COLMILLOS', -60);
  view.add(<Node ref={escenaBal} opacity={0}><FondoAzul T={T} />{bal.nodo}</Node>);

  // ---------- H: las cuatro tarjetas y la quinta ----------
  const escenaCartas = createRef<Node>();
  const tj = tarjetas(5);
  const armas = ['ARMADURA', 'TAMAÑO', 'GARRAS', 'FUERZA'].map(() => createRef<Txt>());
  view.add(
    <Node ref={escenaCartas} opacity={0}>
      <FondoAzul T={T} />
      {tj.nodo}
      {['ARMADURA', 'TAMAÑO', 'GARRAS', 'FUERZA'].map((a, i) => (
        <Txt ref={armas[i]} text={a} fontFamily={LETRA_GRUESA} fontSize={30} fill={NARANJA} x={-620 + i * 310} y={-290} opacity={0} />
      ))}
    </Node>,
  );

  const escenas = [escenaRoca, escenaOso, escenaPie, escenaBarras, escenaOlor, escenaDieta, escenaBal, escenaCartas];
  const corte = (r: typeof escenaRoca) => { for (const e of escenas) e().opacity(e === r ? 1 : 0); };
  const subs = subtitulos(view, INICIO, FIN);

  yield* all(
    subs,
    T(FIN, FIN - INICIO, linear),
    baja(1, t('Ahí vivía') - INICIO, easeInOutCubic),
    en(INICIO, t('entre un millón'), () => textoTiempo().scale(1, 0.4, easeOutBack)),
    en(INICIO, t('provincia de'), () => textoLugar().scale(1, 0.4, easeOutBack)),
    // El oso camina por la pampa.
    en(INICIO, t('Ahí vivía'), () => corte(escenaOso)),
    en(INICIO, t('Ahí vivía'), () => pasosO(9.5 / O.ciclo, 9.5, linear)),
    en(INICIO, t('Arctotherium'), () => nombre().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('En 2011'), () => estudio().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('el oso más'), () => nombre().scale(0, 0.2)),
    // De pie, con la persona.
    en(INICIO, t('alrededor de'), () => corte(escenaPie)),
    en(INICIO, t('alrededor de'), () => kilos.entrar()),
    en(INICIO, t('si se paraba'), () => osoPie().scale(1, 0.6, easeOutBack)),
    // Barras.
    en(INICIO, t('Y el dientes'), () => corte(escenaBarras)),
    en(INICIO, t('bastante más'), () => comp.llenar(0.4)),
    // La escena del olor.
    en(INICIO, t('Imagina la escena'), () => corte(escenaOlor)),
    en(INICIO, t('Imagina la escena'), () => pasosE(7.4 / O.ciclo, 7.4, linear)),
    en(INICIO, t('el olor'), () => olor().opacity(1, 0.5)),
    // ¿Comía carne?
    en(INICIO, t('Y comía carne'), () => corte(escenaDieta)),
    en(INICIO, cuando('Sí.', 404), () => dieta().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('sus dientes'), () => dientes.dibujar()),
    en(INICIO, t('robarles'), () => ladron().scale(1, 0.35, easeOutBack)),
    // Recreada: el oso se acerca al felino.
    en(INICIO, t('No hay ningún'), function* () {
      corte(escenaOlor);
      olor().opacity(0);
      yield* recreada().scale(1, 0.35, easeOutBack);
    }),
    en(INICIO, t('No hay ningún'), () => pasosE(pasosE() + 3.6 / O.ciclo, 3.6, linear)),
    en(INICIO, t('Pelear por esa'), () => corte(escenaBal)),
    en(INICIO, t('Pelear por esa'), () => bal.entrar()),
    en(INICIO, t('Perder la cena'), () => bal.inclinar(-8)),
    en(INICIO, t('Perder un colmillo'), () => bal.inclinar(14)),
    // Las tarjetas.
    en(INICIO, t('Hasta ahora'), () => corte(escenaCartas)),
    en(INICIO, t('Hasta ahora'), function* () {
      yield* tj.entrar(0.06);
      yield* tj.revelar(0, <Dibujo n={'doedicurus'} T={T} scale={0.19} y={-20} /> as any, 'GLIPTODONTE');
      yield* tj.revelar(1, <Dibujo n={'mamut-adulto'} T={T} scale={0.21} y={-20} /> as any, 'MAMUT');
      yield* tj.revelar(2, <Dibujo n={'megaterio-de-pie'} T={T} scale={0.22} y={-20} /> as any, 'PEREZOSO');
      yield* tj.revelar(3, <Dibujo n={'oso-de-pie'} T={T} scale={0.36} y={-20} /> as any, 'OSO GIGANTE');
    }),
    en(INICIO, t('armadura'), () => armas[0]().opacity(1, 0.2)),
    en(INICIO, t('tamaño o'), () => all(armas[1]().opacity(1, 0.2))),
    en(INICIO, t('o garras'), () => all(armas[2]().opacity(1, 0.2), armas[3]().opacity(1, 0.2))),
    en(INICIO, t('Pero el último'), () => tj.resaltar(4)),
    en(INICIO, t('exactamente lo mismo'), () => all(tj.cartas[4]().fill('#3A1414', 0.3),
      tj.revelar(4, <Dibujo n={'smilodon-caminando'} T={T} scale={0.21} y={-20} /> as any, 'DIENTES DE SABLE'))),
  );
});
