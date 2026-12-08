// Prueba "viva": dibujos de la IA + vida hecha con código.
// - Fondo: la pampa de la IA separada en cielo y tierra (se mueven a distinta velocidad).
// - Vida en código: polvo flotando, pasto que se mece, pájaros aleteando, el sol que late, cámara que respira.
// - El dientes de sable: el dibujo oficial doblado como títere (26 cuadros por paso, herramientas/titere.py).
import {Circle, Img, Line, makeScene2D, Node, Rect, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeOutBack, linear, waitFor} from '@revideo/core';

const DURACION = 8;
const CUADROS = 26;
const PASOS_POR_SEGUNDO = 1.15;
const ESCALA_FONDO = 2100 / 1376;

export default makeScene2D('vivo', function* (view) {
  const t = createSignal(0);
  const cuadro = () => Math.floor(t() * PASOS_POR_SEGUNDO * CUADROS) % CUADROS;

  const camara = createRef<Node>();
  view.add(
    <Node ref={camara}>
      {/* Cielo: se desliza despacio (está "lejos") */}
      <Img src={'/dibujos/pampa-cielo.png'} scale={ESCALA_FONDO} x={() => -t() * 4}
        y={-606 + (524 * ESCALA_FONDO) / 2} />
      {/* Resplandor del sol que late */}
      <Circle size={() => 430 + 30 * Math.sin(t() * 1.4)} fill={'#FFD7A0'} opacity={() => 0.16 + 0.05 * Math.sin(t() * 1.4)}
        x={-6} y={70} />
      {/* Pájaros a lo lejos */}
      {[0, 1, 2, 3].map(i => (
        <Line stroke={'#3B2E3E'} lineWidth={4} lineCap={'round'}
          x={() => -1150 + i * 60 + t() * 85} y={() => -250 + (i % 2) * 28 + 7 * Math.sin(t() * 1.2 + i)}
          points={() => {
            const a = 9 * Math.sin(t() * 9 + i * 1.7);
            return [[-15, -a], [0, 4], [15, -a]];
          }} />
      ))}
      {/* Tierra: fija */}
      <Img src={'/dibujos/pampa-tierra.png'} scale={ESCALA_FONDO} y={-20} />
    </Node>,
  );

  // Dientes de sable: todos los cuadros cargados; se ve solo el que toca en cada instante.
  const felino = createRef<Node>();
  view.add(
    <Node ref={felino} x={-1350} y={175} scale={0.8}>
      <Circle size={[760, 60]} fill={'#000'} opacity={0.16} y={300} />
      {Array.from({length: CUADROS}, (_, i) => (
        <Img src={`/dibujos/smilodon-camina/${String(i).padStart(2, '0')}.png`} opacity={() => (cuadro() === i ? 1 : 0)} />
      ))}
    </Node>,
  );

  // Primer plano: pasto que se mece con el viento.
  view.add(
    <Node>
      {Array.from({length: 54}, (_, i) => {
        const x = -1000 + i * 38 + (i % 4) * 9;
        const alto = 60 + ((i * 41) % 70);
        const fase = i * 0.7;
        return (
          <Line lineWidth={8} lineCap={'round'} radius={40} stroke={['#8C8A3A', '#A19B45', '#7A7832'][i % 3]}
            points={() => {
              const s = 13 * Math.sin(t() * 1.7 + fase) + 5 * Math.sin(t() * 3.1 + fase * 2);
              return [[x, 560], [x + s * 0.4, 560 - alto * 0.5], [x + s, 560 - alto]];
            }} />
        );
      })}
    </Node>,
  );
  // Polvo dorado flotando.
  view.add(
    <Node>
      {Array.from({length: 30}, (_, i) => (
        <Circle size={4 + (i % 3) * 3} fill={'#FFE4B5'} opacity={() => 0.2 + 0.25 * Math.sin(t() * 2 + i)}
          x={() => -960 + ((i * 173 + t() * (14 + (i % 5) * 6)) % 1920)}
          y={() => -320 + ((i * 97) % 720) - 14 * Math.sin(t() * 0.8 + i)} />
      ))}
    </Node>,
  );

  // Subtítulo con entrada animada.
  const clave = createRef<Txt>();
  const resto = createRef<Txt>();
  view.add(
    <Rect layout direction={'row'} gap={16} alignItems={'end'} y={455}>
      <Txt ref={resto} text={'el cazador más'} fontFamily={'Arial'} fontSize={44} fill={'white'} opacity={0} />
      <Txt ref={clave} text={'TEMIDO'} fontFamily={'Arial Black'} fontSize={64} fill={'#F6AF58'} scale={0} />
    </Rect>,
  );

  yield* all(
    t(DURACION, DURACION, linear),
    felino().x(250, DURACION, linear),
    camara().scale(1.08, DURACION, linear),
    (function* () {
      yield* waitFor(1.3);
      yield* resto().opacity(1, 0.2);
      yield* waitFor(0.25);
      yield* clave().scale(1, 0.35, easeOutBack);
    })(),
  );
});
