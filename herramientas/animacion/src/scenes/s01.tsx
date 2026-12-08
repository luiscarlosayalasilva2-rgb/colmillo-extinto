// Sección 1 · Gancho (0 a 37,7 s de la voz).
import {Circle, makeScene2D, Node, Rect, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeInOutCubic, easeOutBack, easeOutCubic, linear} from '@revideo/core';
import {cuando, en, LETRA, LETRA_GRUESA, NARANJA, ROJO, subtitulos} from '../lib/base';
import {FondoAzul, Pampa, PrimerPlano} from '../lib/fondos';
import {circuloMano, contador, MapaAmerica, numeroGrande, piramide, tarjetas} from '../lib/graficos';
import {ANIMALES, avanceX, Dibujo} from '../lib/animales';
import {TiterePiezas} from '../lib/titerePiezas';

export const INICIO = 0;
export const FIN = 37.72;

export default makeScene2D('s01', function* (view) {
  const T = createSignal(INICIO);
  const S = ANIMALES.smilodon;
  const ESC = 0.9;
  const pasos = createSignal(0); // fase de la caminata del dientes de sable
  const andar = createSignal(1);
  const espejo = createSignal(false);

  // ---------- Pampa con cámara ----------
  const pampa = createRef<Node>();
  const camara = createRef<Node>();
  const felino = createRef<Node>();
  const leon = createRef<Node>();
  const etLeon = createRef<Txt>();
  const insignia = createRef<Node>();
  const n400 = numeroGrande('~400 KG', 'EL DIENTES DE SABLE MÁS GRANDE', NARANJA, -360, 130);
  // Círculos en coordenadas del dientes de sable (se mueven con él).
  const cPatas = circuloMano((590 - 551) * ESC, (440 - 302) * ESC, 300, 360);
  const cSables = circuloMano((1010 - 551) * ESC, (300 - 302) * ESC, 210, 300);
  const x0 = createSignal(-1450); // se reubica en cada toma nueva
  view.add(
    <Node ref={pampa}>
      <Node ref={camara}>
        <Pampa T={T} />
        <Node ref={felino} x={() => x0() + avanceX(S, ESC, pasos())} y={150}>
          <TiterePiezas cfg={S} fase={pasos} andar={andar} T={T} scale={ESC} espejo={espejo} />
          {cPatas.nodo}
          {cSables.nodo}
        </Node>
        <Node ref={leon} x={1400} y={205} opacity={1}>
          <Dibujo n={'leon'} T={T} scale={0.55} sombra={300} />
        </Node>
        <Txt ref={etLeon} text={'LEÓN ~200 KG'} fontFamily={LETRA_GRUESA} fontSize={30} fill={'white'} x={500} y={410} opacity={0} />
      </Node>
      <PrimerPlano T={T} />
      {n400.nodo}
      <Node ref={insignia} x={640} y={-280} scale={0}>
        <Circle size={330} fill={'#0E303D'} stroke={'white'} lineWidth={6} clip>
          <Dibujo n={'oso-caminando'} T={T} scale={0.42} y={20} />
        </Circle>
        <Txt text={'OSO'} fontFamily={LETRA_GRUESA} fontSize={44} fill={NARANJA} y={210} />
      </Node>
    </Node>,
  );

  // ---------- Mapa: "Es la pampa, hace veinte mil años" ----------
  const mapa = createRef<Node>();
  const textoMapa = createRef<Node>();
  view.add(
    <Node ref={mapa} opacity={0}>
      <FondoAzul T={T} />
      <Node scale={() => 0.75 + 0.02 * (T() - 15.5)} y={-40} x={-200}>
        <MapaAmerica resaltar={'sur'} />
        <Circle size={() => 28 + 8 * Math.sin(T() * 5)} fill={ROJO} x={190} y={560} />
      </Node>
      <Node ref={textoMapa} x={420} y={-40} scale={0}>
        <Txt text={'hace'} fontFamily={LETRA} fontSize={60} fill={'white'} y={-110} />
        <Txt text={'20.000 AÑOS'} fontFamily={LETRA_GRUESA} fontSize={120} fill={NARANJA} />
        <Txt text={'LA PAMPA'} fontFamily={LETRA_GRUESA} fontSize={44} fill={'white'} y={100} />
      </Node>
    </Node>,
  );

  // ---------- Pirámide ----------
  const azul = createRef<Node>();
  const pir = piramide(['PASTO', 'CABALLOS Y CIERVOS', 'GIGANTES HERBÍVOROS']);
  const cont = contador('DEPREDADORES DEL DIENTES DE SABLE', '0');
  const cima = createRef<Node>();
  view.add(
    <Node ref={azul} opacity={0}>
      <FondoAzul T={T} />
      {pir.nodo}
      <Node ref={cima} y={pir.cima - 40} opacity={0}><Dibujo n={'smilodon-caminando'} T={T} scale={0.34} /></Node>
      {cont.nodo}
    </Node>,
  );

  // ---------- Tarjetas con "?" ----------
  const cartas = createRef<Node>();
  const tj = tarjetas(5);
  view.add(<Node ref={cartas} opacity={0}><FondoAzul T={T} />{tj.nodo}</Node>);

  const destello = createRef<Rect>();
  view.add(<Rect ref={destello} width={1920} height={1080} fill={'white'} opacity={0} />);
  const subs = subtitulos(view, INICIO, FIN);

  const corte = (n: Node) => { for (const g of [pampa(), mapa(), azul(), cartas()]) g.opacity(g === n ? 1 : 0); };
  function* flash() { destello().opacity(0.85); yield* destello().opacity(0, 0.35); }
  const t = (f: string, d = 0) => cuando(f, d);
  // La cámara sigue al dientes de sable (offX/offY: punto del animal que queda al centro).
  const seguir = (k: number, offX: number, offY: number) => {
    camara().scale(k);
    camara().position(() => [-(felino().x() + offX) * k, -(150 + offY) * k]);
  };

  yield* all(
    subs,
    T(FIN, FIN - INICIO, linear),
    pasos((FIN - INICIO) / S.ciclo, FIN - INICIO, linear),
    camara().scale(1.06, 3.9, linear),
    // "Pesas hasta 400 kilos": el número; "el doble que un león": entra el león, más liviano.
    en(INICIO, t('Pesas hasta'), () => n400.entrar()),
    en(INICIO, t('el doble que'), () => all(leon().x(560, 0.6, easeOutCubic), camara().scale(0.92, 0.6))),
    en(INICIO, t('león.'), () => etLeon().opacity(1, 0.2)),
    // "Tus brazos...": acercamiento a las patas delanteras + círculo + insignia del oso.
    en(INICIO, t('Tus brazos'), () => {
      n400.ref().opacity(0); leon().opacity(0); etLeon().opacity(0);
      seguir(2, (590 - 551) * ESC, (420 - 302) * ESC);
    }),
    en(INICIO, t('gruesos'), () => cPatas.dibujar()),
    en(INICIO, t('de un oso'), () => insignia().scale(1, 0.35, easeOutBack)),
    // "dos colmillos tan largos como la mano": primer plano de los sables.
    en(INICIO, t('Y de tu boca'), () => {
      insignia().opacity(0); cPatas.ref().opacity(0);
      seguir(2.6, (980 - 551) * ESC, (250 - 302) * ESC);
    }),
    en(INICIO, t('colmillos'), () => cSables.dibujar()),
    // "Es la pampa, hace veinte mil años": mapa.
    en(INICIO, t('Es la pampa'), () => { corte(mapa()); cSables.ref().opacity(0); }),
    en(INICIO, t('Hace 20.000') , () => textoMapa().scale(1, 0.4, easeOutBack)),
    // "Y aquí casi nada se atreve a cazarte": plano abierto de la pampa.
    en(INICIO, t('Y aquí casi'), () => { corte(pampa()); camara().position([0, 0]); camara().scale(1); x0(-750 - avanceX(S, ESC, pasos())); }),
    // "Según todas las reglas": pirámide.
    en(INICIO, t('Según todas'), () => corte(azul())),
    en(INICIO, t('todas las'), () => pir.capa(0)),
    en(INICIO, t('las reglas'), () => pir.capa(1)),
    en(INICIO, t('reglas, no'), () => pir.capa(2)),
    en(INICIO, t('no deberías'), () => all(cima().opacity(1, 0.25), cima().y(pir.cima - 70, 0.4, easeOutBack))),
    en(INICIO, t('nada.', 23), () => cont.entrar()),
    // "Y aun así, a veces, el dientes de sable daba media vuelta".
    en(INICIO, t('Y aún así'), () => { corte(pampa()); x0(-420 - avanceX(S, ESC, pasos())); seguir(1.15, 80, -60); }),
    en(INICIO, t('daba media'), function* () { yield* flash(); }),
    en(INICIO, t('media vuelta'), function* () {
      andar(0);
      espejo(true);
      yield* felino().x(felino().x() - 220, 0.8, easeInOutCubic);
    }),
    // "Hoy vamos a ver la lista cortísima": tarjetas.
    en(INICIO, t('Hoy vamos'), () => corte(cartas())),
    en(INICIO, t('Hoy vamos'), () => tj.entrar()),
    en(INICIO, t('peligroso'), () => tj.resaltar(4)),
    en(INICIO, t('mismas armas'), () => all(tj.cartas[4]().fill('#3A1414', 0.3))),
  );
});
