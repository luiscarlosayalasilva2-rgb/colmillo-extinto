// Sección 4 · Número dos: el gigante con trompa (mamut colombino) (201,68 a 276,94 s de la voz).
import {Circle, Line, makeScene2D, Node, Rect, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeInOutCubic, easeOutBack, easeOutCubic, linear, sequence} from '@revideo/core';
import {AMARILLO, cuando, en, LETRA, LETRA_GRUESA, NARANJA, ROJO, subtitulos} from '../lib/base';
import {FondoAzul, FondoCafe, Pampa, PrimerPlano} from '../lib/fondos';
import {MapaAmerica, numeroGrande, Persona, tarjetas} from '../lib/graficos';
import {ANIMALES, avanceX, Dibujo, pisa} from '../lib/animales';
import {TiterePiezas} from '../lib/titerePiezas';

export const INICIO = 201.68;
export const FIN = 276.94;
const SUELO = 420;

export default makeScene2D('s04', function* (view) {
  const T = createSignal(INICIO);
  const M = ANIMALES.mamut;
  const C = ANIMALES.cria;
  const t = (f: string) => cuando(f, INICIO);

  // ---------- A: el mapa sube a Norteamérica ----------
  const escenaMapa = createRef<Node>();
  const mapa = createRef<Node>();
  const textoMapa = createRef<Node>();
  const norte = createSignal(0);
  view.add(
    <Node ref={escenaMapa}>
      <FondoAzul T={T} />
      <Node ref={mapa} scale={0.95} x={-200} y={() => -200 + 480 * norte()}>
        <Node opacity={() => 1 - norte()}><MapaAmerica resaltar={'sur'} /></Node>
        <Node opacity={norte}><MapaAmerica resaltar={'norte'} /></Node>
        <Circle size={() => 30 + 8 * Math.sin(T() * 5)} fill={ROJO} x={-120} y={-220} opacity={norte} />
      </Node>
      <Node ref={textoMapa} x={480} y={-40} scale={0}>
        <Txt text={'NORTEAMÉRICA'} fontFamily={LETRA_GRUESA} fontSize={96} fill={NARANJA} />
        <Txt text={'el mamut colombino'} fontFamily={LETRA} fontSize={44} fill={'white'} y={90} />
      </Node>
    </Node>,
  );

  // ---------- B: el mamut entra, con elefante y persona para el tamaño ----------
  const escenaTam = createRef<Node>();
  const pasosM = createSignal(0);
  const andarM = createSignal(1);
  const ESC_M = 0.72;
  const tam = numeroGrande('+5 TONELADAS', '4 METROS DE ALTO', NARANJA, -360, 110);
  const comparar = createRef<Node>();
  view.add(
    <Node ref={escenaTam} opacity={0}>
      <Node scale={() => 1.02 + 0.003 * (T() - INICIO)}><Pampa T={T} /></Node>
      <Node ref={comparar} opacity={0}>
        <Dibujo n={'elefante'} T={T} scale={0.64} x={-640} y={SUELO - 0.64 * 300} sombra={290} />
        <Txt text={'ELEFANTE DE HOY'} fontFamily={LETRA_GRUESA} fontSize={28} fill={'white'} x={-640} y={SUELO + 40} />
        <Persona alto={197} x={-300} y={SUELO} />
        <Txt text={'TÚ'} fontFamily={LETRA_GRUESA} fontSize={28} fill={'white'} x={-300} y={SUELO + 40} />
      </Node>
      <TiterePiezas cfg={M} fase={pasosM} andar={andarM} T={T} scale={ESC_M} y={pisa(M, ESC_M)}
        x={() => 150 + avanceX(M, ESC_M, pasosM())} />
      <PrimerPlano T={T} />
      {tam.nodo}
    </Node>,
  );

  // ---------- C: el estudio de 2015: crías por edad ----------
  const escenaCrias = createRef<Node>();
  const estudio = createRef<Node>();
  const crias = [0.2, 0.27, 0.34, 0.41].map(() => createRef<Node>());
  const rango = createRef<Node>();
  const felinoSolo = createRef<Node>();
  const xs = [-600, -250, 140, 590];
  view.add(
    <Node ref={escenaCrias} opacity={0}>
      <FondoAzul T={T} />
      <Node ref={estudio} y={-440} scale={0}>
        <Rect width={720} height={70} radius={10} fill={'#F2EAD8'} />
        <Txt text={'2015 · FELINOS CONTRA MAMUTS POR EDAD'} fontFamily={LETRA_GRUESA} fontSize={28} fill={'#2B2B2B'} />
      </Node>
      <Line points={[[-860, 300], [860, 300]]} stroke={'rgba(255,255,255,0.25)'} lineWidth={4} />
      {[0.2, 0.27, 0.34, 0.41].map((e, i) => (
        <Node ref={crias[i]} x={xs[i]} scale={0}>
          <TiterePiezas cfg={C} fase={() => 0} andar={() => 0} T={T} scale={e} y={pisa(C, e, 300)} />
          <Txt text={`${i + 1} AÑO${i ? 'S' : ''}`} fontFamily={LETRA_GRUESA} fontSize={36} fill={'white'} y={350} />
        </Node>
      ))}
      <Node ref={rango} opacity={0}>
        <Rect x={170} y={-250} width={1080} height={16} radius={8} fill={NARANJA} />
        <Rect x={-370} y={-250} width={16} height={60} radius={8} fill={NARANJA} />
        <Rect x={710} y={-250} width={16} height={60} radius={8} fill={NARANJA} />
        <Txt text={'UN FELINO SOLO'} fontFamily={LETRA_GRUESA} fontSize={44} fill={NARANJA} x={170} y={-305} />
      </Node>
      <Node ref={felinoSolo} x={-640} y={-160} scale={0}><Dibujo n={'smilodon-acechando'} T={T} scale={0.26} /></Node>
    </Node>,
  );

  // ---------- D: en grupo contra una hembra (estimación) ----------
  const escenaGrupo = createRef<Node>();
  const cazadores = [[-620, 330, false], [620, 330, true], [-380, 420, false], [400, 430, true]] as const;
  const gatos = cazadores.map(() => createRef<Node>());
  const marca = createRef<Node>();
  const duda = createRef<Txt>();
  view.add(
    <Node ref={escenaGrupo} opacity={0}>
      <Pampa T={T} sinPajaros />
      <Dibujo n={'mamut-adulto'} T={T} scale={0.66} y={SUELO - 0.66 * 322 - 40} sombra={300} />
      {cazadores.map(([x, y, e], i) => (
        <Node ref={gatos[i]} x={x * 1.8} y={y - 120}><Dibujo n={'smilodon-acechando'} T={T} scale={0.34} espejo={e} sombra={190} /></Node>
      ))}
      <PrimerPlano T={T} />
      <Node ref={marca} x={-650} y={-400} scale={0}>
        <Rect width={360} height={80} radius={12} fill={'rgba(5,20,26,0.85)'} stroke={AMARILLO} lineWidth={4} />
        <Txt text={'ESTIMACIÓN'} fontFamily={LETRA_GRUESA} fontSize={40} fill={AMARILLO} />
      </Node>
      <Txt ref={duda} text={'¿CAZABA EN GRUPO?'} fontFamily={LETRA_GRUESA} fontSize={80} fill={'white'} y={-300} scale={0}
        shadowColor={'rgba(0,0,0,0.6)'} shadowBlur={20} />
    </Node>,
  );

  // ---------- E: la cueva de Texas ----------
  const escenaCueva = createRef<Node>();
  const foto = createRef<Node>();
  const textoCueva = createRef<Node>();
  view.add(
    <Node ref={escenaCueva} opacity={0}>
      <FondoCafe T={T} />
      <Node ref={foto} y={40} rotation={-3} scale={0}>
        <Rect width={1000} height={600} fill={'#F2EAD8'} shadowColor={'rgba(0,0,0,0.5)'} shadowBlur={30} />
        <Rect width={940} height={520} fill={'#2B1D12'} y={-10} clip>
          <Dibujo n={'hueso-marcas'} T={T} scale={0.7} y={30} />
        </Rect>
        <Txt text={'CUEVA FRIESENHAHN · TEXAS'} fontFamily={LETRA_GRUESA} fontSize={26} fill={'#2B2B2B'} y={280} />
      </Node>
      <Node ref={textoCueva} y={-400} scale={0}>
        <Txt text={'HOMOTHERIUM'} fontFamily={LETRA_GRUESA} fontSize={64} fill={NARANJA} />
        <Txt text={'huesos de crías de ~2 años'} fontFamily={LETRA} fontSize={40} fill={'white'} y={64} />
      </Node>
    </Node>,
  );

  // ---------- F: el macho adulto y la manada ----------
  const escenaMacho = createRef<Node>();
  const camara = createRef<Node>();
  const pasosMacho = createSignal(0);
  const andarMacho = createSignal(1);
  const ESC_G = 1.05;
  const manada = createRef<Node>();
  view.add(
    <Node ref={escenaMacho} opacity={0}>
      <Node ref={camara}>
        <Pampa T={T} sinPajaros />
        <Node ref={manada} opacity={0}>
          {[[-1100, 0.45, 0.2], [700, 0.5, 0.55], [1150, 0.42, 0.8]].map(([x, e, d]) => (
            <TiterePiezas cfg={M} fase={() => pasosMacho() * 0.8 + d} T={T} scale={e} y={pisa(M, e, 250)}
              andar={andarMacho} x={() => x + avanceX(M, e, pasosMacho() * 0.8)} />
          ))}
        </Node>
        <TiterePiezas cfg={M} fase={pasosMacho} andar={andarMacho} T={T} scale={ESC_G} y={pisa(M, ESC_G, 470)}
          x={() => -600 + avanceX(M, ESC_G, pasosMacho())} />
      </Node>
      <PrimerPlano T={T} />
    </Node>,
  );

  // ---------- G: la regla ----------
  const escenaRegla = createRef<Node>();
  const si = createRef<Node>();
  const no = createRef<Node>();
  const regla = createRef<Node>();
  view.add(
    <Node ref={escenaRegla} opacity={0}>
      <FondoAzul T={T} />
      <Node ref={regla} y={-380} scale={0}>
        <Txt text={'LA REGLA DEL MAMUT'} fontFamily={LETRA_GRUESA} fontSize={80} fill={NARANJA} />
        <Txt text={'la misma del gliptodonte'} fontFamily={LETRA} fontSize={40} fill={'white'} y={70} />
      </Node>
      <Node ref={si} x={-420} scale={0}>
        <TiterePiezas cfg={C} fase={() => 0} andar={() => 0} T={T} scale={0.42} y={0} />
        <Txt text={'EL PEQUEÑO SÍ'} fontFamily={LETRA_GRUESA} fontSize={60} fill={'#7BD88F'} y={230} />
      </Node>
      <Node ref={no} x={420} scale={0}>
        <TiterePiezas cfg={M} fase={() => 0} andar={() => 0} T={T} scale={0.55} y={-20} />
        <Txt text={'EL GRANDE NO'} fontFamily={LETRA_GRUESA} fontSize={60} fill={ROJO} y={230} />
      </Node>
    </Node>,
  );

  // ---------- H: las tarjetas ----------
  const escenaCartas = createRef<Node>();
  const tj = tarjetas(5);
  view.add(<Node ref={escenaCartas} opacity={0}><FondoAzul T={T} />{tj.nodo}</Node>);

  const destello = createRef<Rect>();
  view.add(<Rect ref={destello} width={1920} height={1080} fill={'white'} opacity={0} />);
  const escenas = [escenaMapa, escenaTam, escenaCrias, escenaGrupo, escenaCueva, escenaMacho, escenaRegla, escenaCartas];
  const corte = (r: typeof escenaMapa) => { for (const e of escenas) e().opacity(e === r ? 1 : 0); };
  function* flash() { destello().opacity(0.85); yield* destello().opacity(0, 0.35); }
  function* temblor(n = 6) { for (let i = 0; i < n; i++) yield* camara().position([(i % 2 ? -1 : 1) * 18, (i % 2 ? 1 : -1) * 10], 0.04); yield* camara().position([0, 0], 0.06); }
  const subs = subtitulos(view, INICIO, FIN);

  yield* all(
    subs,
    T(FIN, FIN - INICIO, linear),
    norte(1, 1.6, easeInOutCubic),
    en(INICIO, t('Norteamérica'), () => textoMapa().scale(1, 0.4, easeOutBack)),
    en(INICIO, t('el primo'), () => mapa().scale(1.15, 4, linear)),
    // El mamut entra caminando; luego aparecen el elefante y la persona.
    en(INICIO, t('Más de cinco'), () => corte(escenaTam)),
    en(INICIO, t('Más de cinco'), () => pasosM(3.8, 3.8 * M.ciclo, linear)),
    en(INICIO, t('Más de cinco'), () => tam.entrar()),
    en(INICIO, t('cuatro metros'), () => comparar().opacity(1, 0.4)),
    // El estudio de 2015.
    en(INICIO, t('Podía un'), () => corte(escenaCrias)),
    en(INICIO, t('Podía un'), () => sequence(0.15, ...crias.map(c => c().scale(1, 0.4, easeOutBack)))),
    en(INICIO, t('En 2015'), () => estudio().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('un felino solo'), () => all(felinoSolo().scale(1, 0.35, easeOutBack), rango().opacity(1, 0.4))),
    en(INICIO, t('de 2 a 4'), () => all(...crias.slice(1).map(c => c().scale(1.12, 0.3, easeOutBack)), crias[0]().opacity(0.4, 0.3))),
    // En grupo contra una hembra.
    en(INICIO, t('Y en grupo'), () => corte(escenaGrupo)),
    en(INICIO, t('Y en grupo'), () => all(...gatos.map((g, i) => g().x(cazadores[i][0], 1.2, easeOutCubic)), marca().scale(1, 0.35, easeOutBack))),
    en(INICIO, t('nadie sabe'), () => duda().scale(1, 0.35, easeOutBack)),
    // La cueva de Texas.
    en(INICIO, t('Y hay pruebas'), () => corte(escenaCueva)),
    en(INICIO, t('Y hay pruebas'), () => all(foto().scale(1, 0.45, easeOutBack), foto().rotation(2, 0.45))),
    en(INICIO, t('el Homotherium'), () => textoCueva().scale(1, 0.4, easeOutBack)),
    en(INICIO, t('el Homotherium'), () => foto().scale(1.08, 6, linear)),
    // El macho adulto: destello, manada, pisada.
    en(INICIO, t('Pero un macho'), () => corte(escenaMacho)),
    en(INICIO, t('Pero un macho'), () => all(flash(), camara().scale(1.15, 10, linear))),
    en(INICIO, t('Pero un macho'), function* () { yield* pasosMacho(5, 5 * M.ciclo, linear); yield* andarMacho(0, 0.5); }),
    en(INICIO, t('toda la manada'), () => manada().opacity(1, 0.6)),
    en(INICIO, t('Una pisada'), () => temblor()),
    en(INICIO, t('Para siempre'), () => temblor(4)),
    // La regla.
    en(INICIO, t('Así que la regla'), () => corte(escenaRegla)),
    en(INICIO, t('Así que la regla'), () => all(regla().scale(1, 0.4, easeOutBack), si().scale(0.6, 0.4), no().scale(0.6, 0.4),
      si().opacity(0.5, 0.4), no().opacity(0.5, 0.4))),
    en(INICIO, t('el pequeño'), () => all(si().scale(1, 0.35, easeOutBack), si().opacity(1, 0.2))),
    en(INICIO, t('el grande'), () => all(no().scale(1, 0.35, easeOutBack), no().opacity(1, 0.2))),
    // Las tarjetas: blindado, gigante y… el perezoso.
    en(INICIO, t('Hasta aquí'), () => corte(escenaCartas)),
    en(INICIO, t('Hasta aquí'), function* () {
      yield* tj.entrar(0.08);
      yield* tj.revelar(0, <Dibujo n={'doedicurus'} T={T} scale={0.19} y={-20} /> as any, 'GLIPTODONTE');
      yield* tj.revelar(1, <Dibujo n={'mamut-adulto'} T={T} scale={0.21} y={-20} /> as any, 'MAMUT');
    }),
    en(INICIO, t('todavía más'), () => tj.resaltar(2)),
    en(INICIO, t('un perezoso'), () => tj.revelar(2, <Dibujo n={'megaterio-de-pie'} T={T} scale={0.22} y={-20} /> as any, 'PEREZOSO')),
  );
});
