// Video 1 · Gancho (0 a 38 s). Cada cosa aparece en el segundo exacto en que la voz dice la palabra.
import {Audio, Circle, Img, Line, makeScene2D, Node, Rect, Txt} from '@revideo/2d';
import {all, createRef, easeInOutCubic, easeOutBack, easeOutCubic, linear, sequence, ThreadGenerator, waitFor} from '@revideo/core';

const NARANJA = '#F6AF58';
const ROJO = '#ED6254';
const AMARILLO = '#F5D76E';
const LETRA = 'Arial';
const LETRA_GRUESA = 'Arial Black';

// Subtítulos: [palabra, segundo en que se dice, color si es palabra clave]. Salen de la transcripción de la voz.
type Palabra = [string, number, string?];
const SUBTITULOS: {fin: number; palabras: Palabra[]}[] = [
  {fin: 1.2, palabras: [['imagina', 0.0], ['ESTO', 0.34, NARANJA]]},
  {fin: 2.6, palabras: [['el', 1.28], ['cazador', 1.46], ['más', 1.84], ['TEMIDO', 2.16, NARANJA]]},
  {fin: 3.95, palabras: [['de', 2.6], ['SUDAMÉRICA', 2.7, NARANJA]]},
  {fin: 5.85, palabras: [['pesas', 3.88], ['hasta', 4.04], ['400 KILOS', 4.26, NARANJA]]},
  {fin: 7.75, palabras: [['el', 5.82], ['doble', 5.92], ['que', 6.36], ['un', 6.54], ['LEÓN', 6.7, NARANJA]]},
  {fin: 10.75, palabras: [['tan', 8.48], ['gruesos', 8.72], ['como', 9.12], ['los', 9.34], ['de', 9.52], ['un', 9.68], ['OSO', 9.86, NARANJA]]},
  {fin: 12.6, palabras: [['dos', 11.84], ['COLMILLOS', 12.1, NARANJA]]},
  {fin: 15.3, palabras: [['tan', 12.58], ['largos', 12.8], ['como', 13.26], ['una', 13.74], ['MANO', 13.88, NARANJA]]},
  {fin: 16.5, palabras: [['es', 15.52], ['la', 15.7], ['PAMPA', 15.88, NARANJA]]},
  {fin: 20.5, palabras: [['casi', 18.26], ['NADA', 18.62, NARANJA], ['se', 19.0], ['atreve', 19.14], ['a', 19.42], ['cazarte', 19.56]]},
  {fin: 22.56, palabras: [['según', 20.88], ['todas', 21.06], ['las', 21.5], ['REGLAS', 21.7, NARANJA]]},
  {fin: 24.6, palabras: [['no', 22.56], ['deberías', 22.62], ['tenerle', 23.0], ['MIEDO', 23.46, NARANJA], ['a', 23.68], ['nada', 23.82]]},
  {fin: 26.5, palabras: [['y', 24.94], ['aun', 25.08], ['así', 25.3], ['a', 26.02], ['VECES', 26.14, NARANJA]]},
  {fin: 28.5, palabras: [['daba', 27.3], ['MEDIA', 27.6, ROJO], ['VUELTA', 27.86, ROJO]]},
  {fin: 32.7, palabras: [['la', 29.74], ['lista', 29.86], ['CORTÍSIMA', 30.1, NARANJA]]},
  {fin: 34.5, palabras: [['el', 32.72], ['más', 32.82], ['PELIGROSO', 32.98, ROJO]]},
  {fin: 35.5, palabras: [['no', 33.84], ['era', 34.08], ['el', 34.28], ['más', 34.36], ['GRANDE', 34.54, NARANJA]]},
  {fin: 37.9, palabras: [['tenía', 35.78], ['sus', 36.02], ['mismas', 36.28], ['ARMAS', 36.6, ROJO]]},
];

// Ejecuta una acción en un segundo exacto del video (todas las líneas de tiempo arrancan en 0).
function* en(segundo: number, accion: () => ThreadGenerator): ThreadGenerator {
  yield* waitFor(segundo);
  yield* accion();
}
function* instante(f: () => void): ThreadGenerator {
  f();
}

export default makeScene2D('gancho', function* (view) {
  view.add(<Audio src={'/voz-gancho.wav'} play={true} />);

  // ---------- Escena de la pampa (con "cámara" que se acerca) ----------
  const pampa = createRef<Node>();
  const camara = createRef<Node>();
  const smilodon = createRef<Img>();
  const leon = createRef<Img>();
  const etiquetaLeon = createRef<Txt>();
  const numero400 = createRef<Rect>();
  const circuloPatas = createRef<Circle>();
  const circuloColmillos = createRef<Circle>();
  const insignaOso = createRef<Node>();
  const titulo20000 = createRef<Node>();
  const destello = createRef<Rect>();

  view.add(
    <Node ref={pampa}>
      <Node ref={camara}>
        <Img src={'/dibujos/fondo-pampa.jpg'} width={2100} height={1172} y={-20} />
        <Img ref={smilodon} src={'/dibujos/smilodon-caminando.png'} scale={0.9} x={-1500} y={170} />
        <Img ref={leon} src={'/dibujos/leon.png'} scale={0.58} x={1500} y={225} />
        <Txt ref={etiquetaLeon} text={'LEÓN ~200 KG'} fontFamily={LETRA_GRUESA} fontSize={30} fill={'white'} x={500} y={440} opacity={0} />
        <Circle ref={circuloPatas} size={[300, 380]} stroke={AMARILLO} lineWidth={7} x={215} y={300} end={0} />
        <Circle ref={circuloColmillos} size={[200, 260]} stroke={AMARILLO} lineWidth={6} x={365} y={205} end={0} />
      </Node>
      <Rect ref={numero400} layout direction={'column'} alignItems={'center'} y={-360} scale={0}>
        <Txt text={'~400 KG'} fontFamily={LETRA_GRUESA} fontSize={120} fill={NARANJA} />
        <Txt text={'EL DIENTES DE SABLE MÁS GRANDE'} fontFamily={LETRA_GRUESA} fontSize={28} fill={'white'} />
      </Rect>
      <Node ref={insignaOso} x={640} y={-300} scale={0}>
        <Circle size={330} fill={'#0E303D'} stroke={'white'} lineWidth={6} clip>
          <Img src={'/dibujos/oso-caminando.png'} scale={0.42} y={20} />
        </Circle>
        <Txt text={'OSO'} fontFamily={LETRA_GRUESA} fontSize={44} fill={NARANJA} y={210} />
      </Node>
      <Node ref={titulo20000} opacity={0}>
        <Txt text={'hace'} fontFamily={LETRA} fontSize={60} fill={'white'} y={-150} />
        <Txt text={'20.000 AÑOS'} fontFamily={LETRA_GRUESA} fontSize={150} fill={NARANJA} y={-40} />
      </Node>
    </Node>,
  );

  // ---------- Escena azul: pirámide de "quién come a quién" ----------
  const azul = createRef<Node>();
  const capas = [createRef<Node>(), createRef<Node>(), createRef<Node>()];
  const cimaSmilodon = createRef<Img>();
  const contador = createRef<Rect>();
  const capa = (i: number, ancho1: number, ancho2: number, y: number, texto: string, color: string) => (
    <Node ref={capas[i]} y={y + 40} opacity={0}>
      <Line points={[[-ancho1 / 2, 70], [ancho1 / 2, 70], [ancho2 / 2, -70], [-ancho2 / 2, -70]]} closed fill={color} />
      <Txt text={texto} fontFamily={LETRA_GRUESA} fontSize={38} fill={'white'} />
    </Node>
  );
  view.add(
    <Node ref={azul} opacity={0}>
      <Img src={'/dibujos/fondo-azul.png'} width={1920} height={1080} />
      {capa(0, 1100, 880, 330, 'PASTO', '#2C6E63')}
      {capa(1, 860, 640, 175, 'CABALLOS Y CIERVOS', '#2B5E73')}
      {capa(2, 620, 400, 20, 'GIGANTES HERBÍVOROS', '#35506E')}
      <Img ref={cimaSmilodon} src={'/dibujos/smilodon-caminando.png'} scale={0.36} y={-190} opacity={0} />
      <Rect ref={contador} layout direction={'column'} alignItems={'center'} gap={4} y={-405} padding={18} radius={12}
        stroke={ROJO} lineWidth={4} lineDash={[14, 10]} scale={0}>
        <Txt text={'DEPREDADORES DEL DIENTES DE SABLE'} fontFamily={LETRA_GRUESA} fontSize={26} fill={'white'} />
        <Txt text={'0'} fontFamily={LETRA_GRUESA} fontSize={86} fill={ROJO} />
      </Rect>
    </Node>,
  );

  // ---------- Escena de las tarjetas con "?" ----------
  const cartas = createRef<Node>();
  const tarjetas = [0, 1, 2, 3, 4].map(() => createRef<Rect>());
  const signos = [0, 1, 2, 3, 4].map(() => createRef<Txt>());
  view.add(
    <Node ref={cartas} opacity={0}>
      <Img src={'/dibujos/fondo-azul.png'} width={1920} height={1080} />
      {tarjetas.map((r, i) => (
        <Rect ref={r} width={270} height={380} radius={18} fill={'#0E303D'} stroke={'#3D7088'} lineWidth={4}
          x={-620 + i * 310} y={-40} opacity={0}>
          <Txt ref={signos[i]} text={'?'} fontFamily={LETRA_GRUESA} fontSize={150} fill={ROJO} />
          <Txt text={`0${i + 1}`} fontFamily={LETRA_GRUESA} fontSize={34} fill={'#7FA6B8'} y={150} />
        </Rect>
      ))}
    </Node>,
  );

  // ---------- Destello blanco para los golpes ----------
  view.add(<Rect ref={destello} width={1920} height={1080} fill={'white'} opacity={0} />);

  // ---------- Subtítulos (abajo, palabra por palabra) ----------
  const lineas = SUBTITULOS.map(() => createRef<Rect>());
  const textos = SUBTITULOS.map(s => s.palabras.map(() => createRef<Txt>()));
  SUBTITULOS.forEach((s, i) =>
    view.add(
      <Rect ref={lineas[i]} layout direction={'row'} alignItems={'end'} gap={16} y={440} opacity={0}>
        {s.palabras.map(([p, , color], j) => (
          <Txt ref={textos[i][j]} text={p} fill={color ?? 'white'} opacity={0}
            fontFamily={color ? LETRA_GRUESA : LETRA} fontSize={color ? 64 : 44} />
        ))}
      </Rect>,
    ),
  );
  function* subtitulos(): ThreadGenerator {
    let t = 0;
    for (let i = 0; i < SUBTITULOS.length; i++) {
      const s = SUBTITULOS[i];
      yield* waitFor(s.palabras[0][1] - t);
      t = s.palabras[0][1];
      lineas[i]().opacity(1);
      for (let j = 0; j < s.palabras.length; j++) {
        yield* waitFor(s.palabras[j][1] - t);
        t = s.palabras[j][1];
        textos[i][j]().opacity(1);
      }
      yield* waitFor(s.fin - t);
      t = s.fin;
      lineas[i]().opacity(0);
    }
  }

  const corte = (mostrar: Node) => {
    for (const n of [pampa(), azul(), cartas()]) n.opacity(n === mostrar ? 1 : 0);
  };
  function* flash(): ThreadGenerator {
    destello().opacity(0.85);
    yield* destello().opacity(0, 0.35);
  }
  // Balanceo al caminar: el cuerpo sube y baja un poco, como en cada paso.
  function* caminar(veces: number): ThreadGenerator {
    const y0 = smilodon().y();
    for (let i = 0; i < veces; i++) {
      yield* smilodon().y(y0 - 9, 0.27, easeInOutCubic);
      yield* smilodon().y(y0, 0.27, easeInOutCubic);
    }
  }

  yield* all(
    subtitulos(),

    // 0 s: el dientes de sable entra caminando hasta el centro; la cámara se acerca despacio.
    smilodon().x(0, 1.6, easeOutCubic),
    caminar(7),
    camara().scale(1.06, 3.9, linear),

    // 4,3 s: "400 kilos".
    en(4.26, () => numero400().scale(1, 0.4, easeOutBack)),
    // 5,8 s: el felino se corre a la izquierda y entra el león, más liviano.
    en(5.82, () => all(smilodon().x(-420, 0.6, easeInOutCubic), smilodon().scale(0.78, 0.6), camara().scale(1, 0.6),
      numero400().y(-400, 0.6))),
    en(6.4, () => leon().x(500, 0.5, easeOutCubic)),
    en(6.75, () => etiquetaLeon().opacity(1, 0.2)),

    // 7,8 s: corte. Acercamiento a las patas delanteras.
    en(7.78, () => instante(() => {
      numero400().opacity(0); leon().opacity(0); etiquetaLeon().opacity(0);
      smilodon().position([0, 170]).scale(0.9);
      camara().scale(2).position([-436, -630]);
    })),
    en(7.79, () => camara().scale(2.15, 2.9, linear)),
    en(8.72, () => circuloPatas().end(1, 0.45, easeOutCubic)),
    en(9.86, () => insignaOso().scale(1, 0.35, easeOutBack)),

    // 10,7 s: corte. Primer plano de la cara y los colmillos.
    en(10.72, () => instante(() => {
      insignaOso().opacity(0); circuloPatas().opacity(0);
      camara().scale(2.7).position([-975, -545]);
    })),
    en(10.73, () => camara().scale(2.85, 4.5, linear)),
    en(12.1, () => circuloColmillos().end(1, 0.45, easeOutCubic)),

    // 15,5 s: corte. Plano abierto de la pampa con el felino lejos, y "hace 20.000 años".
    en(15.52, () => instante(() => {
      circuloColmillos().opacity(0);
      camara().scale(1).position([0, 0]);
      smilodon().scale(0.32).position([560, 260]);
    })),
    en(15.53, () => all(camara().scale(1.08, 5, linear), smilodon().x(300, 5, linear))),
    en(16.48, () => titulo20000().opacity(1, 0.25)),
    en(18.0, () => titulo20000().opacity(0, 0.3)),

    // 20,9 s: corte a la pirámide. Se arma una capa por palabra.
    en(20.88, () => instante(() => corte(azul()))),
    en(21.06, () => capas[0]().opacity(1, 0.2)),
    en(21.06, () => capas[0]().y(330, 0.3, easeOutCubic)),
    en(21.5, () => all(capas[1]().opacity(1, 0.2), capas[1]().y(175, 0.3, easeOutCubic))),
    en(21.7, () => all(capas[2]().opacity(1, 0.2), capas[2]().y(20, 0.3, easeOutCubic))),
    en(22.56, () => all(cimaSmilodon().opacity(1, 0.25), cimaSmilodon().y(-160, 0.4, easeOutBack))),
    en(23.82, () => contador().scale(1, 0.35, easeOutBack)),

    // 24,9 s: vuelta a la pampa. A las "veces"... el dientes de sable da media vuelta.
    en(24.94, () => instante(() => {
      corte(pampa());
      titulo20000().opacity(0);
      camara().scale(1.15).position([0, -40]);
      smilodon().scale(0.9).position([0, 170]);
    })),
    en(24.95, () => camara().scale(1.25, 2.3, linear)),
    en(24.95, () => caminar(4)),
    en(27.3, flash),
    en(27.6, () => all(smilodon().scale.x(-0.9, 0.35, easeInOutCubic), smilodon().x(-260, 0.8, easeOutCubic))),

    // 29,1 s: corte a las tarjetas con "?": la lista cortísima.
    en(29.14, () => instante(() => corte(cartas()))),
    en(29.24, () => sequence(0.22, ...tarjetas.map(t => all(t().opacity(1, 0.2), t().y(-60, 0.35, easeOutBack))))),
    // "el más peligroso": la última tarjeta se adelanta; "sus mismas armas": se enciende en rojo.
    en(32.98, () => all(tarjetas[4]().scale(1.12, 0.3, easeOutBack), tarjetas[4]().stroke(ROJO, 0.3))),
    en(36.28, () => all(tarjetas[4]().fill('#3A1414', 0.3), signos[4]().scale(1.25, 0.3, easeOutBack))),
    en(37.9, () => waitFor(0.2)),
  );
});
