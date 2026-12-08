// Sección 8 · ¿Y si fueras tú? (495,74 a 559,04 s de la voz).
import {Circle, makeScene2D, Node, Rect, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeOutBack, easeOutCubic, linear} from '@revideo/core';
import {AMARILLO, cuando, en, LETRA, LETRA_GRUESA, NARANJA, ROJO, subtitulos} from '../lib/base';
import {FondoAzul, Pampa, PrimerPlano} from '../lib/fondos';
import {ANIMALES, avanceX, Dibujo, pisa} from '../lib/animales';
import {TiterePiezas} from '../lib/titerePiezas';

export const INICIO = 495.74;
export const FIN = 559.04;
const VERDE = '#7BD88F';

export default makeScene2D('s08', function* (view) {
  const T = createSignal(INICIO);
  const S = ANIMALES.smilodon;
  const M = ANIMALES.mamut;
  const C = ANIMALES.cria;
  const t = (f: string) => cuando(f, INICIO);

  // ---------- A: la pregunta ----------
  const escenaPregunta = createRef<Node>();
  const pregunta = createRef<Node>();
  view.add(
    <Node ref={escenaPregunta}>
      <FondoAzul T={T} />
      <Node ref={pregunta} scale={0} y={-40}>
        <Txt text={'¿Y SI FUERAS TÚ?'} fontFamily={LETRA_GRUESA} fontSize={130} fill={'white'} shadowColor={'rgba(0,0,0,0.6)'} shadowBlur={20} />
        <Dibujo n={'smilodon-caminando'} T={T} scale={0.32} y={230} />
      </Node>
    </Node>,
  );

  // ---------- B: macho joven con hambre (con recuadro de videojuego) ----------
  const escenaHambre = createRef<Node>();
  const pasos = createSignal(0);
  const hud = createRef<Node>();
  const dias = createRef<Txt>();
  const ESC = 0.75;
  view.add(
    <Node ref={escenaHambre} opacity={0}>
      <Node scale={() => 1.03 + 0.003 * (T() - INICIO)}><Pampa T={T} /></Node>
      <TiterePiezas cfg={S} fase={pasos} T={T} scale={ESC} y={pisa(S, ESC, 450)} x={() => -420 + avanceX(S, ESC, pasos())} />
      <PrimerPlano T={T} />
      <Node ref={hud} x={-560} y={-360} scale={0}>
        <Rect width={620} height={170} radius={12} fill={'rgba(5,20,26,0.85)'} stroke={NARANJA} lineWidth={4} />
        <Txt text={'HAMBRE'} fontFamily={LETRA_GRUESA} fontSize={34} fill={'white'} x={-280} y={-36} offsetX={-1} />
        <Rect x={10} y={-36} width={300} height={30} radius={6} fill={'rgba(255,255,255,0.15)'} offsetX={-1} />
        <Rect x={10} y={-36} width={() => 240 + 8 * Math.sin(T() * 6)} height={30} radius={6} fill={ROJO} offsetX={-1} />
        <Txt ref={dias} text={'DÍAS SIN COMER: 0'} fontFamily={LETRA_GRUESA} fontSize={34} fill={AMARILLO} x={-280} y={34} offsetX={-1} />
      </Node>
    </Node>,
  );

  // ---------- C: las tres opciones ----------
  const escenaOpciones = createRef<Node>();
  const paneles = [0, 1, 2].map(() => createRef<Rect>());
  const cruces = [0, 1, 2].map(() => createRef<Txt>());
  const cuenta = createRef<Txt>();
  const check = createRef<Txt>();
  const condicion = createRef<Node>();
  const esperar = createRef<Node>();
  const ops = [
    {letra: 'A', texto: 'GLIPTODONTE DORMIDO'},
    {letra: 'B', texto: 'PEREZOSO COMIENDO'},
    {letra: 'C', texto: 'CRÍA ATRASADA'},
  ];
  view.add(
    <Node ref={escenaOpciones} opacity={0}>
      <FondoAzul T={T} />
      {ops.map((o, i) => (
        <Rect ref={paneles[i]} x={-600 + i * 600} y={-30} width={540} height={600} radius={20} fill={'#0E303D'}
          stroke={'#3D7088'} lineWidth={5} scale={0}>
          <Txt text={o.letra} fontFamily={LETRA_GRUESA} fontSize={80} fill={NARANJA} y={-230} />
          {i === 0 && (
            <Node y={10}>
              <Dibujo n={'doedicurus'} T={T} scale={0.36} />
              {[0, 1, 2].map(k => (
                <Txt text={'z'} fontFamily={LETRA_GRUESA} fontSize={40 + k * 10} fill={'white'}
                  x={() => 120 + k * 30 + 6 * Math.sin(T() * 2 + k)} y={() => -90 - ((T() * 30 + k * 40) % 120)}
                  opacity={() => 1 - ((T() * 30 + k * 40) % 120) / 120} />
              ))}
            </Node>
          )}
          {i === 1 && <Dibujo n={'megaterio-de-pie'} T={T} scale={0.36} y={10} />}
          {i === 2 && (
            <Node y={30}>
              <Dibujo n={'mamut-adulto'} T={T} scale={0.3} x={-60} y={-20} />
              <TiterePiezas cfg={C} fase={() => 0} andar={() => 0} T={T} scale={0.15} x={170} y={50} />
            </Node>
          )}
          <Txt text={o.texto} fontFamily={LETRA_GRUESA} fontSize={34} fill={'white'} y={230} />
          <Txt ref={cruces[i]} text={'✕'} fontFamily={LETRA_GRUESA} fontSize={420} fill={ROJO} scale={0} />
        </Rect>
      ))}
      <Txt ref={check} text={'✓'} fontFamily={LETRA_GRUESA} fontSize={140} fill={VERDE} x={830} y={-300} scale={0} />
      <Txt ref={cuenta} text={''} fontFamily={LETRA_GRUESA} fontSize={300} fill={'white'} shadowColor={'rgba(0,0,0,0.7)'} shadowBlur={30} />
      <Node ref={condicion} x={600} y={350} scale={0}>
        <Rect width={600} height={80} radius={12} fill={'rgba(5,20,26,0.9)'} stroke={VERDE} lineWidth={4} />
        <Txt text={'SOLO SI LA CRÍA SE ALEJA'} fontFamily={LETRA_GRUESA} fontSize={34} fill={VERDE} />
      </Node>
      <Node ref={esperar} y={-40} scale={0}>
        <Rect width={900} height={260} radius={20} fill={'rgba(5,20,26,0.92)'} stroke={NARANJA} lineWidth={6} />
        <Txt text={'ESPERAR'} fontFamily={LETRA_GRUESA} fontSize={170} fill={NARANJA} />
      </Node>
    </Node>,
  );

  // ---------- D: escondido en el pasto, mirando la manada ----------
  const escenaPasto = createRef<Node>();
  const pasosM = createSignal(0);
  const frase1 = createRef<Node>();
  const frase2 = createRef<Node>();
  const suicidio = createRef<Node>();
  view.add(
    <Node ref={escenaPasto} opacity={0}>
      <Pampa T={T} sinPajaros />
      {[[-300, 0.42, 0], [80, 0.46, 0.4], [420, 0.4, 0.75]].map(([x, e, d]) => (
        <TiterePiezas cfg={M} fase={() => pasosM() + d} T={T} scale={e} y={pisa(M, e, 300)} x={() => x + avanceX(M, e, pasosM())} />
      ))}
      <TiterePiezas cfg={C} fase={() => pasosM() * 1.2} T={T} scale={0.22} y={pisa(C, 0.22, 310)}
        x={() => -720 + avanceX(C, 0.22, pasosM() * 1.2)} />
      <Node x={-560} y={() => 520 + 6 * Math.sin(T() * 1.5)}>
        <Dibujo n={'smilodon-acechando'} T={T} scale={0.62} />
      </Node>
      <PrimerPlano T={T} />
      <Rect width={1920} height={200} y={470} fill={'#3E5A22'} opacity={0.45} />
      <Node ref={suicidio} y={-380} scale={0}>
        <Txt text={'ATACAR A LA VISTA = SUICIDIO'} fontFamily={LETRA_GRUESA} fontSize={64} fill={ROJO} shadowColor={'rgba(0,0,0,0.7)'} shadowBlur={20} />
      </Node>
      <Node ref={frase1} y={-380} scale={0}>
        <Txt text={'NO GANA EL MÁS VALIENTE'} fontFamily={LETRA_GRUESA} fontSize={70} fill={'white'} shadowColor={'rgba(0,0,0,0.7)'} shadowBlur={20} />
      </Node>
      <Node ref={frase2} y={-270} scale={0}>
        <Txt text={'GANA EL QUE VUELVE ENTERO'} fontFamily={LETRA_GRUESA} fontSize={76} fill={NARANJA} shadowColor={'rgba(0,0,0,0.7)'} shadowBlur={20} />
      </Node>
    </Node>,
  );

  const escenas = [escenaPregunta, escenaHambre, escenaOpciones, escenaPasto];
  const corte = (r: typeof escenaPregunta) => { for (const e of escenas) e().opacity(e === r ? 1 : 0); };
  const subs = subtitulos(view, INICIO, FIN);
  const resaltar = (i: number, color: string) => all(paneles[i]().scale(1.08, 0.3, easeOutBack), paneles[i]().stroke(color, 0.3));
  const normal = (i: number) => all(paneles[i]().scale(1, 0.25), paneles[i]().stroke('#3D7088', 0.25));

  yield* all(
    subs,
    T(FIN, FIN - INICIO, linear),
    en(INICIO, INICIO + 0.15, () => pregunta().scale(1, 0.4, easeOutBack)),
    // Macho joven con hambre.
    en(INICIO, t('Eres un macho'), () => corte(escenaHambre)),
    en(INICIO, t('Eres un macho'), () => all(hud().scale(1, 0.3, easeOutBack), pasos(4 / S.ciclo, 4, linear))),
    en(INICIO, t('cuatro días'), function* () {
      for (let d = 1; d <= 4; d++) { dias().text(`DÍAS SIN COMER: ${d}`); yield* dias().scale(1.15, 0.08).to(1, 0.12); }
    }),
    // Las tres opciones.
    en(INICIO, t('Delante tienes'), () => corte(escenaOpciones)),
    en(INICIO, t('La A:'), () => paneles[0]().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('La B:'), () => paneles[1]().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('La C:'), () => paneles[2]().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('Piénsalo'), function* () {
      for (const n of ['3', '2', '1']) { cuenta().text(n); cuenta().scale(1.4); yield* cuenta().scale(1, 0.6, easeOutCubic); }
      cuenta().text('');
    }),
    // A: lata blindada.
    en(INICIO, t('La A parece'), () => resaltar(0, AMARILLO)),
    en(INICIO, t('un colmillo menos'), () => all(normal(0), cruces[0]().scale(1, 0.3, easeOutBack))),
    // B: cuatro toneladas de garras.
    en(INICIO, t('La B es'), () => resaltar(1, AMARILLO)),
    en(INICIO, t('No, gracias'), () => all(normal(1), cruces[1]().scale(1, 0.3, easeOutBack))),
    // C: la única con premio.
    en(INICIO, t('Queda la C'), () => all(resaltar(2, VERDE), check().scale(1, 0.35, easeOutBack))),
    en(INICIO, t('la madre está'), () => condicion().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('esperar.'), () => esperar().scale(1, 0.35, easeOutBack)),
    // Escondido en el pasto alto.
    en(INICIO, t('Te escondes'), () => corte(escenaPasto)),
    en(INICIO, t('Te escondes'), () => pasosM((FIN - t('Te escondes')) / M.ciclo, FIN - t('Te escondes'), linear)),
    en(INICIO, t('Atacar a la'), () => suicidio().scale(1, 0.35, easeOutBack)),
    en(INICIO, t('En la naturaleza'), () => all(suicidio().scale(0, 0.2), frase1().scale(1, 0.35, easeOutBack))),
    en(INICIO, t('Gana el que'), () => frase2().scale(1, 0.35, easeOutBack)),
  );
});
