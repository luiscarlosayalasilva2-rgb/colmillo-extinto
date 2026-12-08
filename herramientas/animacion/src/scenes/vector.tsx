// Prueba 100 % código (sin imágenes): pampa viva + dientes de sable dibujado con curvas y con esqueleto.
import {Circle, Gradient, Line, makeScene2D, Node, Rect, Txt} from '@revideo/2d';
import {all, createRef, createSignal, easeOutBack, linear, waitFor} from '@revideo/core';
import {AVANCE_POR_CICLO, MARCHA, Smilodon} from '../personajes/smilodon';

const DURACION = 9;
const ESCALA = 0.85;

export default makeScene2D('vector', function* (view) {
  const t = createSignal(0);

  const cielo = new Gradient({
    type: 'linear', from: [0, -560], to: [0, 140],
    stops: [{offset: 0, color: '#2B4561'}, {offset: 0.4, color: '#7E5A78'}, {offset: 0.78, color: '#E08560'}, {offset: 1, color: '#F6B679'}],
  });
  const suelo = new Gradient({
    type: 'linear', from: [0, 150], to: [0, 560],
    stops: [{offset: 0, color: '#B4A552'}, {offset: 0.5, color: '#A39646'}, {offset: 1, color: '#8C823B'}],
  });
  const cerros = (y: number, alto: number, n: number, sem: number): [number, number][] => {
    const pts: [number, number][] = [[-1400, 700]];
    for (let i = 0; i <= n; i++) {
      const x = -1400 + (i * 2800) / n;
      pts.push([x, y - alto * (0.55 + 0.45 * Math.sin(i * 1.3 + sem) * Math.cos(i * 0.45 + sem * 2))]);
    }
    pts.push([1400, 700]);
    return pts;
  };

  const camara = createRef<Node>();
  view.add(
    <Node ref={camara}>
      <Rect width={2800} height={1500} fill={cielo} />
      <Circle size={() => 560 + 30 * Math.sin(t() * 1.3)} fill={'#FFD5A0'} opacity={0.16} x={120} y={90} />
      <Circle size={330} fill={'#FFD9A6'} opacity={0.35} x={120} y={90} />
      <Circle size={230} fill={'#FDDCA8'} x={120} y={90} />
      {[0, 1, 2, 3].map(i => (
        <Node x={() => -1300 + i * 650 + ((t() * (14 + i * 5)) % 2600)} y={-360 + (i % 3) * 75} opacity={0.5}>
          <Rect width={380} height={40} radius={20} fill={'#B68AA0'} />
          <Rect width={210} height={36} radius={18} fill={'#C397AC'} x={70} y={-22} />
        </Node>
      ))}
      <Line points={cerros(150, 80, 16, 1)} closed fill={'#73566C'} x={() => -t() * 5} />
      <Line points={cerros(185, 55, 22, 4)} closed fill={'#6E6A4C'} x={() => -t() * 11} />
      <Rect width={2800} height={500} y={420} fill={suelo} />
      {/* Matas de pasto lejanas */}
      {Array.from({length: 18}, (_, i) => (
        <Node x={-1100 + i * 130 + ((i * 53) % 70)} y={210 + ((i * 29) % 80)}>
          {[-14, 0, 14].map(d => (
            <Line points={() => [[d, 0], [d * 1.6 + 4 * Math.sin(t() * 1.5 + i), -26 - Math.abs(d)]]}
              stroke={'#7F7A37'} lineWidth={5} lineCap={'round'} />
          ))}
        </Node>
      ))}
      {[[-760, 330], [560, 350], [900, 270], [-260, 260]].map(([x, y], i) => (
        <Node x={x} y={y} rotation={() => 1.2 * Math.sin(t() * 1.1 + i)}>
          <Circle size={120} fill={'#6E7136'} />
          <Circle size={86} fill={'#7E8140'} x={64} y={12} />
          <Circle size={76} fill={'#626530'} x={-58} y={16} />
        </Node>
      ))}
      {[0, 1, 2, 3].map(i => (
        <Line stroke={'#3B2E3E'} lineWidth={4} lineCap={'round'}
          x={() => -1150 + i * 64 + t() * 80} y={() => -250 + (i % 2) * 26 + 7 * Math.sin(t() * 1.1 + i)}
          points={() => {
            const a = 9 * Math.sin(t() * 9 + i * 1.7);
            return [[-15, -a], [0, 4], [15, -a]];
          }} />
      ))}
    </Node>,
  );

  // El dientes de sable avanza exactamente lo que dan sus pasos (los pies no patinan).
  const velocidad = (AVANCE_POR_CICLO * ESCALA) / MARCHA.ciclo;
  const felino = createRef<Node>();
  view.add(
    <Node ref={felino} x={() => -1500 + velocidad * t()} y={85}>
      <Smilodon t={t} scale={ESCALA} />
    </Node>,
  );

  // Primer plano: pasto que se mece y polvo dorado.
  view.add(
    <Node>
      {Array.from({length: 56}, (_, i) => {
        const x = -1000 + i * 37 + (i % 4) * 9;
        const alto = 55 + ((i * 41) % 70);
        return (
          <Line lineWidth={8} lineCap={'round'} radius={40} stroke={['#8A853A', '#9E9844', '#777331'][i % 3]}
            points={() => {
              const s = 12 * Math.sin(t() * 1.7 + i * 0.7) + 5 * Math.sin(t() * 3.1 + i * 1.4);
              return [[x, 560], [x + s * 0.4, 560 - alto * 0.5], [x + s, 560 - alto]];
            }} />
        );
      })}
      {Array.from({length: 30}, (_, i) => (
        <Circle size={4 + (i % 3) * 3} fill={'#FFE4B5'} opacity={() => 0.2 + 0.25 * Math.sin(t() * 2 + i)}
          x={() => -960 + ((i * 173 + t() * (14 + (i % 5) * 6)) % 1920)}
          y={() => -320 + ((i * 97) % 720) - 14 * Math.sin(t() * 0.8 + i)} />
      ))}
    </Node>,
  );

  const resto = createRef<Txt>();
  const clave = createRef<Txt>();
  view.add(
    <Rect layout direction={'row'} gap={16} alignItems={'end'} y={455}>
      <Txt ref={resto} text={'el cazador más'} fontFamily={'Arial'} fontSize={44} fill={'white'} opacity={0} />
      <Txt ref={clave} text={'TEMIDO'} fontFamily={'Arial Black'} fontSize={64} fill={'#F6AF58'} scale={0} />
    </Rect>,
  );

  yield* all(
    t(DURACION, DURACION, linear),
    camara().scale(1.07, DURACION, linear),
    (function* () {
      yield* waitFor(1.4);
      yield* resto().opacity(1, 0.2);
      yield* waitFor(0.25);
      yield* clave().scale(1, 0.35, easeOutBack);
    })(),
  );
});
