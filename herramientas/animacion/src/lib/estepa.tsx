// Fondo "estepa fría con bruma" en motion graphics: colores apagados, capas que se pierden en la niebla,
// rayos de luz suaves, partículas y viñeta. camX = cuánto se movió la cámara (cada capa se corre distinto: parallax).
import {Gradient, Node, Rect, Spline, Circle} from '@revideo/2d';

type P = [number, number];

function cerros(semilla: number, y: number, alto: number, ancho = 6000, n = 28): P[] {
  const pts: P[] = [[-ancho / 2, 900]];
  for (let i = 0; i <= n; i++) {
    const x = -ancho / 2 + (i * ancho) / n;
    const h = Math.sin(i * 0.9 + semilla) * 0.5 + Math.sin(i * 0.37 + semilla * 2.1) * 0.35 + Math.sin(i * 2.3 + semilla) * 0.15;
    pts.push([x, y - alto * (0.6 + 0.4 * h)]);
  }
  pts.push([ancho / 2, 900]);
  return pts;
}

const CAPAS = [
  {pts: cerros(1.2, -40, 260), color: '#8C9EA1', par: 0.08},   // cordillera lejana
  {pts: cerros(3.7, 60, 150), color: '#6F858A', par: 0.18},
  {pts: cerros(5.1, 150, 90), color: '#566C72', par: 0.35},
  {pts: cerros(7.9, 250, 40), color: '#41555C', par: 0.6},     // suelo donde camina el animal
];

export function Estepa({T, camX}: {T: () => number; camX: () => number}) {
  const cielo = new Gradient({type: 'linear', from: [0, -540], to: [0, 200],
    stops: [{offset: 0, color: '#1C2A33'}, {offset: 0.45, color: '#4A606B'}, {offset: 0.8, color: '#8FA3A6'}, {offset: 1, color: '#B7C4C1'}]});
  const niebla = (y: number, alto: number, op: number) => new Gradient({type: 'linear', from: [0, y - alto], to: [0, y + 40],
    stops: [{offset: 0, color: 'rgba(143,163,166,0)'}, {offset: 1, color: `rgba(143,163,166,${op})`}]});
  return (
    <Node>
      <Rect width={1920} height={1080} fill={cielo} />
      {/* rayos de luz suaves que bajan del cielo */}
      {[[-620, 120, 0.07], [-330, 70, 0.05], [-80, 160, 0.06], [260, 90, 0.045], [560, 130, 0.055]].map(([x, w, o], i) => (
        <Rect x={() => x - camX() * 0.05 + 18 * Math.sin(T() * 0.15 + i)} y={-200} width={w} height={1100} rotation={-10}
          fill={new Gradient({type: 'linear', from: [0, -550], to: [0, 550],
            stops: [{offset: 0, color: `rgba(230,235,226,${o})`}, {offset: 1, color: 'rgba(230,235,226,0)'}]})} />
      ))}
      {CAPAS.map((c, i) => (
        <Node x={() => -camX() * c.par}>
          <Spline points={c.pts} closed smoothness={0.5} fill={c.color} />
          {i < 3 && <Rect width={6000} height={320} y={CAPAS[i + 1].pts[1][1] - 40} fill={niebla(CAPAS[i + 1].pts[1][1] - 40, 160, 0.55 - i * 0.08)} />}
        </Node>
      ))}
      {/* partículas en el aire, a distintas distancias */}
      {Array.from({length: 70}, (_, i) => {
        const prof = 0.2 + ((i * 37) % 80) / 100;
        return (
          <Circle size={2 + prof * 5} fill={'#DCE3DE'} opacity={0.25 + prof * 0.35}
            x={() => ((((i * 271) % 2400) - 1200 - camX() * prof * 0.6 + T() * 12 * prof) % 2400 + 3600) % 2400 - 1200}
            y={() => -460 + ((i * 131) % 820) + 20 * Math.sin(T() * 0.4 + i) + T() * 6 * prof} />
        );
      })}
    </Node>
  );
}

/** Pasto oscuro en primer plano (va delante del animal) y viñeta. */
export function PrimerPlanoFrio({T, camX}: {T: () => number; camX: () => number}) {
  const hojas: P[][] = [];
  for (let i = 0; i < 260; i++) {
    const x = -3000 + i * 23 + ((i * 53) % 17);
    const h = 40 + ((i * 97) % 70);
    hojas.push([[x, 560], [x + 9, 560], [x + 4 + ((i * 13) % 9) - 4, 560 - h]]);
  }
  const vineta = new Gradient({type: 'radial', from: [0, 0], to: [0, 0], fromRadius: 380, toRadius: 1150,
    stops: [{offset: 0, color: 'rgba(10,16,20,0)'}, {offset: 1, color: 'rgba(10,16,20,0.78)'}]});
  return (
    <Node>
      <Node x={() => -camX() * 1.15}>
        {hojas.map((h, i) => (
          <Spline points={() => h.map((p, k) => (k === 2 ? [p[0] + 6 * Math.sin(T() * 1.1 + i * 0.7), p[1]] : p) as P)}
            closed smoothness={0.1} fill={'#172228'} />
        ))}
        <Rect x={0} y={560 + 60} width={6000} height={120} fill={'#172228'} />
      </Node>
      <Rect width={1920} height={1080} fill={vineta} />
    </Node>
  );
}
