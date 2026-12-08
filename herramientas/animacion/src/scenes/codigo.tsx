// Prueba: todo dibujado con código (sin imágenes) y todo en movimiento.
// La pampa al atardecer y un dientes de sable armado por partes, con un ciclo de caminata.
import {Circle, Gradient, Line, makeScene2D, Node, Rect, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeOutBack, easeOutCubic, linear, waitFor} from '@revideo/core';

const DURACION = 7;

// Colores del dientes de sable (planos, dos tonos, como el dibujo oficial).
const PIEL = '#CF9E5E';
const PIEL_SOMBRA = '#AE7E45';
const PIEL_LEJOS = '#8F6334';
const CREMA = '#EEDDB8';
const MARFIL = '#F3E7C6';
const MANCHA = '#B8874C';
const OSCURO = '#3A2615';

export default makeScene2D('codigo', function* (view) {
  // Reloj de la escena: todo lo que se mueve "solo" depende de él.
  const t = createSignal(0);
  const paso = () => t() * 2 * Math.PI * 1.15; // fase de la caminata (1,15 pasos por segundo)

  // ---------------- PAISAJE ----------------
  const cielo = new Gradient({
    type: 'linear', from: [0, -540], to: [0, 200],
    stops: [{offset: 0, color: '#2E4A66'}, {offset: 0.45, color: '#8A5E78'}, {offset: 0.8, color: '#E58A62'}, {offset: 1, color: '#F7B77A'}],
  });
  const ola = (y: number, alto: number, desde: number, n: number, sem: number) => {
    const pts: [number, number][] = [[-1300, 600]];
    for (let i = 0; i <= n; i++) {
      const x = -1300 + (i * 2600) / n;
      pts.push([x, y - alto * (0.5 + 0.5 * Math.sin(i * 1.7 + sem) * Math.cos(i * 0.6 + sem))]);
    }
    pts.push([1300, 600]);
    return pts;
  };

  const camara = createRef<Node>();
  view.add(
    <Node ref={camara}>
      <Rect width={2600} height={1400} fill={cielo} />
      {/* Sol con resplandor que late despacio */}
      <Circle size={() => 520 + 25 * Math.sin(t() * 1.3)} fill={'#F9C88A'} opacity={0.18} x={180} y={70} />
      <Circle size={260} fill={'#FBD29A'} x={180} y={70} />
      {/* Nubes que se desplazan */}
      {[0, 1, 2].map(i => (
        <Node x={() => -900 + i * 700 + ((t() * (18 + i * 6)) % 2400)} y={-330 + i * 70} opacity={0.55}>
          <Rect width={360} height={46} radius={23} fill={'#B98AA0'} />
          <Rect width={200} height={40} radius={20} fill={'#C798AD'} x={60} y={-26} />
        </Node>
      ))}
      {/* Cerros lejanos (se mueven poco) y cercanos (se mueven más): parece profundidad */}
      <Line points={ola(170, 70, 0, 14, 1)} closed fill={'#7A5A6E'} x={() => -t() * 6} />
      <Line points={ola(215, 45, 0, 18, 4)} closed fill={'#6F6A4E'} x={() => -t() * 12} />
      {/* Pasto */}
      <Rect width={2600} height={500} y={480} fill={'#A9A24C'} />
      <Rect width={2600} height={300} y={600} fill={'#968F3F'} />
      {/* Arbustos */}
      {[[-700, 300], [520, 330], [880, 260], [-300, 250]].map(([x, y]) => (
        <Node x={x} y={y}>
          <Circle size={110} fill={'#6E7136'} />
          <Circle size={80} fill={'#7E8140'} x={60} y={10} />
          <Circle size={70} fill={'#626530'} x={-55} y={15} />
        </Node>
      ))}
      {/* Pájaros a lo lejos, aleteando */}
      {[0, 1, 2].map(i => (
        <Line stroke={'#3B2E3E'} lineWidth={4} lineCap={'round'}
          x={() => -1100 + i * 70 + t() * 90} y={() => -220 + i * 26 + 8 * Math.sin(t() * 1.1 + i)}
          points={() => {
            const a = 10 * Math.sin(t() * 9 + i * 1.3);
            return [[-16, -a], [0, 4], [16, -a]];
          }} />
      ))}
    </Node>,
  );

  // ---------------- DIENTES DE SABLE POR PARTES ----------------
  // Una pata = muslo que gira en la cadera + pierna que gira en la rodilla + pata.
  const pata = (x: number, y: number, ancho: number, sup: number, inf: number, color: string, desfase: number, trasera: boolean) => (
    <Node x={x} y={y} rotation={() => 24 * Math.sin(paso() + desfase)}>
      <Rect width={ancho} height={sup + ancho / 2} radius={ancho / 2} fill={color} y={sup / 2} />
      <Node y={sup} rotation={() => (trasera ? 1 : -1) * Math.max(0, Math.sin(paso() + desfase + 0.9)) * 38}>
        <Rect width={ancho * 0.82} height={inf + ancho / 2} radius={ancho * 0.41} fill={color} y={inf / 2} />
        <Rect width={ancho * 1.3} height={ancho * 0.55} radius={ancho * 0.27} fill={color} y={inf + 4} x={ancho * 0.22} />
      </Node>
    </Node>
  );

  const felino = createRef<Node>();
  const cuerpo = createRef<Node>();
  view.add(
    <Node ref={felino} x={-1400} y={150} scale={1}>
      {/* Sombra en el suelo */}
      <Circle size={[620, 60]} fill={'#000'} opacity={0.18} y={300} />
      <Node ref={cuerpo} y={() => 6 * Math.sin(2 * paso())}>
        {/* Patas del lado lejano (más oscuras, detrás del cuerpo) */}
        {pata(-165, 40, 58, 120, 118, PIEL_LEJOS, Math.PI, true)}
        {pata(150, 35, 74, 115, 120, PIEL_LEJOS, 0, false)}
        {/* Colita corta */}
        <Rect width={80} height={34} radius={17} fill={PIEL_SOMBRA} x={-300} y={-55}
          rotation={() => -25 + 10 * Math.sin(paso() * 0.5)} />
        {/* Cuerpo: anca, lomo y hombros más altos y pesados */}
        <Circle size={[250, 230]} fill={PIEL} x={-175} y={-5} />
        <Rect width={420} height={225} radius={110} fill={PIEL} x={-20} y={0} />
        <Circle size={[290, 270]} fill={PIEL} x={140} y={-25} />
        <Circle size={[280, 110]} fill={CREMA} x={-10} y={85} />
        <Circle size={[150, 190]} fill={CREMA} x={225} y={20} />
        {/* Manchas suaves */}
        {[[-120, -60], [-40, -80], [40, -60], [110, -95], [-190, -30], [0, -20], [80, -15]].map(([x, y]) => (
          <Circle size={22} fill={MANCHA} x={x} y={y} />
        ))}
        {/* Sombra del vientre y del hombro (segundo tono) */}
        <Circle size={[200, 70]} fill={PIEL_SOMBRA} x={140} y={70} opacity={0.6} />
        {/* Cabeza: sube y baja un poco con cada paso */}
        <Node x={300} y={() => -95 + 5 * Math.sin(2 * paso() + 0.7)} rotation={() => 3 * Math.sin(paso())}>
          <Rect width={120} height={150} radius={50} fill={PIEL} x={-50} y={40} rotation={-25} />
          <Rect width={180} height={135} radius={58} fill={PIEL} />
          <Rect width={90} height={70} radius={30} fill={CREMA} x={70} y={22} />
          <Circle size={30} fill={OSCURO} x={110} y={-8} />
          <Line points={[[-50, -55], [-20, -105], [5, -55]]} closed fill={PIEL_SOMBRA} />
          <Circle size={16} fill={OSCURO} x={35} y={-22} />
          {/* Los sables: largos y curvos, por debajo de la mandíbula */}
          <Line points={[[45, 45], [58, 110], [48, 175]]} stroke={MARFIL} lineWidth={20} lineCap={'round'} radius={60} />
          <Line points={[[78, 45], [90, 105], [80, 160]]} stroke={'#E2D3AC'} lineWidth={16} lineCap={'round'} radius={60} />
        </Node>
        {/* Patas del lado cercano (delante del cuerpo) */}
        {pata(-165, 40, 62, 120, 118, PIEL_SOMBRA, 0, true)}
        {pata(150, 35, 80, 115, 120, PIEL, Math.PI, false)}
      </Node>
    </Node>,
  );

  // ---------------- PRIMER PLANO: pasto que se mece y polvo que flota ----------------
  const hojas = Array.from({length: 46}, (_, i) => {
    const x = -1000 + i * 45 + (i % 3) * 11;
    const alto = 70 + ((i * 37) % 60);
    const fase = i * 0.9;
    return (
      <Line lineWidth={9} lineCap={'round'} stroke={i % 2 ? '#7D7A33' : '#8E8A3C'}
        points={() => {
          const s = 14 * Math.sin(t() * 1.6 + fase);
          return [[x, 545], [x + s * 0.4, 545 - alto * 0.5], [x + s, 545 - alto]];
        }} radius={40} />
    );
  });
  view.add(<Node>{hojas}</Node>);
  const motas = Array.from({length: 26}, (_, i) => (
    <Circle size={4 + (i % 3) * 3} fill={'#FFE2B0'}
      opacity={() => 0.25 + 0.25 * Math.sin(t() * 2 + i)}
      x={() => -960 + ((i * 173 + t() * (14 + (i % 5) * 6)) % 1920)}
      y={() => -300 + ((i * 97) % 700) - 12 * Math.sin(t() * 0.8 + i)} />
  ));
  view.add(<Node>{motas}</Node>);

  // Subtítulo de prueba con entrada "viva"
  const palabra = createRef<Txt>();
  view.add(
    <Rect layout direction={'row'} gap={16} alignItems={'end'} y={455}>
      <Txt text={'el cazador más'} fontFamily={'Arial'} fontSize={44} fill={'white'} />
      <Txt ref={palabra} text={'TEMIDO'} fontFamily={'Arial Black'} fontSize={64} fill={'#F6AF58'} scale={0} />
    </Rect>,
  );

  yield* all(
    t(DURACION, DURACION, linear),
    felino().x(-60, 4.5, linear),
    camara().scale(1.07, DURACION, linear),
    (function* () {
      yield* waitFor(1.2);
      yield* palabra().scale(1, 0.35, easeOutBack);
    })(),
    (function* () {
      yield* waitFor(4.5);
      yield* felino().x(60, 2.5, easeOutCubic);
    })(),
  );
});
