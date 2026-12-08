// Fondos vivos hechos con código. Todos reciben T (segundos) y nunca quedan quietos.
import {Circle, Gradient, Line, Node, Rect} from '@revideo/2d';
import {SimpleSignal} from '@revideo/core';

type Reloj = {T: SimpleSignal<number>};

const cerros = (y: number, alto: number, n: number, sem: number): [number, number][] => {
  const pts: [number, number][] = [[-1500, 760]];
  for (let i = 0; i <= n; i++) {
    const x = -1500 + (i * 3000) / n;
    pts.push([x, y - alto * (0.55 + 0.45 * Math.sin(i * 1.3 + sem) * Math.cos(i * 0.45 + sem * 2))]);
  }
  pts.push([1500, 760]);
  return pts;
};

/** La pampa al atardecer: cielo, sol que late, nubes, cerros en capas, pasto, arbustos y pájaros. */
export function Pampa({T, sinPajaros}: Reloj & {sinPajaros?: boolean}) {
  const cielo = new Gradient({type: 'linear', from: [0, -560], to: [0, 140],
    stops: [{offset: 0, color: '#2B4561'}, {offset: 0.4, color: '#7E5A78'}, {offset: 0.78, color: '#E08560'}, {offset: 1, color: '#F6B679'}]});
  const suelo = new Gradient({type: 'linear', from: [0, 150], to: [0, 560],
    stops: [{offset: 0, color: '#B4A552'}, {offset: 0.5, color: '#A39646'}, {offset: 1, color: '#8C823B'}]});
  return (
    <Node>
      <Rect width={3000} height={1600} fill={cielo} />
      <Circle size={() => 560 + 30 * Math.sin(T() * 1.3)} fill={'#FFD5A0'} opacity={0.16} x={120} y={90} />
      <Circle size={330} fill={'#FFD9A6'} opacity={0.35} x={120} y={90} />
      <Circle size={230} fill={'#FDDCA8'} x={120} y={90} />
      {[0, 1, 2, 3].map(i => (
        <Node x={() => -1400 + i * 700 + ((T() * (14 + i * 5)) % 2800)} y={-360 + (i % 3) * 75} opacity={0.5}>
          <Rect width={380} height={40} radius={20} fill={'#B68AA0'} />
          <Rect width={210} height={36} radius={18} fill={'#C397AC'} x={70} y={-22} />
        </Node>
      ))}
      <Line points={cerros(150, 80, 16, 1)} closed fill={'#73566C'} x={() => -((T() * 5) % 200)} />
      <Line points={cerros(185, 55, 22, 4)} closed fill={'#6E6A4C'} x={() => -((T() * 11) % 260)} />
      <Rect width={3000} height={520} y={420} fill={suelo} />
      {Array.from({length: 20}, (_, i) => (
        <Node x={-1200 + i * 130 + ((i * 53) % 70)} y={210 + ((i * 29) % 80)}>
          {[-14, 0, 14].map(d => (
            <Line points={() => [[d, 0], [d * 1.6 + 4 * Math.sin(T() * 1.5 + i), -26 - Math.abs(d)]]}
              stroke={'#7F7A37'} lineWidth={5} lineCap={'round'} />
          ))}
        </Node>
      ))}
      {[[-760, 330], [560, 350], [900, 270], [-260, 260]].map(([x, y], i) => (
        <Node x={x} y={y} rotation={() => 1.2 * Math.sin(T() * 1.1 + i)}>
          <Circle size={120} fill={'#6E7136'} />
          <Circle size={86} fill={'#7E8140'} x={64} y={12} />
          <Circle size={76} fill={'#626530'} x={-58} y={16} />
        </Node>
      ))}
      {!sinPajaros && [0, 1, 2, 3].map(i => (
        <Line stroke={'#3B2E3E'} lineWidth={4} lineCap={'round'}
          x={() => -1150 + i * 64 + ((T() * 80) % 2600)} y={() => -250 + (i % 2) * 26 + 7 * Math.sin(T() * 1.1 + i)}
          points={() => {
            const a = 9 * Math.sin(T() * 9 + i * 1.7);
            return [[-15, -a], [0, 4], [15, -a]];
          }} />
      ))}
    </Node>
  );
}

/** Pasto en primer plano que se mece, y polvo dorado flotando (va encima de los animales). */
export function PrimerPlano({T, polvo = true}: Reloj & {polvo?: boolean}) {
  return (
    <Node>
      {Array.from({length: 56}, (_, i) => {
        const x = -1000 + i * 37 + (i % 4) * 9;
        const alto = 55 + ((i * 41) % 70);
        return (
          <Line lineWidth={8} lineCap={'round'} radius={40} stroke={['#8A853A', '#9E9844', '#777331'][i % 3]}
            points={() => {
              const s = 12 * Math.sin(T() * 1.7 + i * 0.7) + 5 * Math.sin(T() * 3.1 + i * 1.4);
              return [[x, 560], [x + s * 0.4, 560 - alto * 0.5], [x + s, 560 - alto]];
            }} />
        );
      })}
      {polvo && Array.from({length: 30}, (_, i) => (
        <Circle size={4 + (i % 3) * 3} fill={'#FFE4B5'} opacity={() => 0.2 + 0.25 * Math.sin(T() * 2 + i)}
          x={() => -960 + ((i * 173 + T() * (14 + (i % 5) * 6)) % 1920)}
          y={() => -320 + ((i * 97) % 720) - 14 * Math.sin(T() * 0.8 + i)} />
      ))}
    </Node>
  );
}

/** Fondo azul de las infografías: degradado, rayos de luz que se mecen y partículas. */
export function FondoAzul({T}: Reloj) {
  const g = new Gradient({type: 'radial', from: [0, -160], to: [0, -160], fromRadius: 0, toRadius: 1250,
    stops: [{offset: 0, color: '#1D5166'}, {offset: 0.55, color: '#0B2631'}, {offset: 1, color: '#030B0F'}]});
  return (
    <Node>
      <Rect width={2000} height={1200} fill={g} />
      {[-700, -330, 40, 420, 760].map((x, i) => (
        <Rect width={150 + (i % 2) * 60} height={1500} x={() => x + 30 * Math.sin(T() * 0.3 + i)} y={-200}
          rotation={14} fill={'#7FD1E8'} opacity={() => 0.035 + 0.02 * Math.sin(T() * 0.7 + i * 2)} />
      ))}
      {Array.from({length: 40}, (_, i) => (
        <Rect width={10 + (i % 4) * 8} height={2} radius={1} fill={'#9FD3E2'} opacity={() => 0.15 + 0.15 * Math.sin(T() + i)}
          x={() => 980 - ((i * 211 + T() * (20 + (i % 5) * 8)) % 1960)} y={-500 + ((i * 89) % 1000)} />
      ))}
    </Node>
  );
}

/** Fondo café oscuro con un foco de luz desde arriba (para fósiles y documentos). */
export function FondoCafe({T}: Reloj) {
  const g = new Gradient({type: 'radial', from: [0, -100], to: [0, -100], fromRadius: 0, toRadius: 1200,
    stops: [{offset: 0, color: '#3A2E24'}, {offset: 0.6, color: '#1C1611'}, {offset: 1, color: '#0A0807'}]});
  const luz = new Gradient({type: 'linear', from: [0, -540], to: [0, 400],
    stops: [{offset: 0, color: 'rgba(255,236,200,0.20)'}, {offset: 1, color: 'rgba(255,236,200,0.02)'}]});
  return (
    <Node>
      <Rect width={2000} height={1200} fill={g} />
      <Line points={[[-140, -560], [140, -560], [460, 420], [-460, 420]]} closed fill={luz}
        opacity={() => 0.85 + 0.15 * Math.sin(T() * 1.7)} />
      <Rect width={2000} height={300} y={480} fill={'#140F0B'} />
      {Array.from({length: 26}, (_, i) => (
        <Circle size={3 + (i % 3) * 2} fill={'#FFE9C6'} opacity={() => 0.15 + 0.2 * Math.sin(T() * 1.5 + i)}
          x={() => -380 + ((i * 97) % 760) + 20 * Math.sin(T() * 0.4 + i)}
          y={() => 380 - ((i * 131 + T() * (12 + (i % 4) * 5)) % 900)} />
      ))}
    </Node>
  );
}
