// Caja de herramientas gráfica (estilo ApexMorph). Cada pieza devuelve su nodo y sus animaciones.
import {Circle, Line, Node, Path, Rect, Txt} from '@revideo/2d';
import {all, createRef, easeInOutCubic, easeOutBack, easeOutCubic, sequence, ThreadGenerator, waitFor} from '@revideo/core';
import {AMARILLO, LETRA, LETRA_GRUESA, NARANJA, ROJO} from './base';

export const CARTA = '#0E303D';
export const BORDE_CARTA = '#3D7088';
export const OSCURO = '#3A2614';

/** Fila de tarjetas boca abajo con "?" y número. revelar(i) cambia el "?" por un texto/dibujo. */
export function tarjetas(n: number, y = -40, ancho = 270, alto = 380, sep = 310) {
  const cartas = Array.from({length: n}, () => createRef<Rect>());
  const signos = Array.from({length: n}, () => createRef<Txt>());
  const contenidos = Array.from({length: n}, () => createRef<Node>());
  const x0 = -((n - 1) * sep) / 2;
  const nodo = (
    <Node>
      {cartas.map((c, i) => (
        <Rect ref={c} width={ancho} height={alto} radius={18} fill={CARTA} stroke={BORDE_CARTA} lineWidth={4}
          x={x0 + i * sep} y={y + 40} opacity={0}>
          <Txt ref={signos[i]} text={'?'} fontFamily={LETRA_GRUESA} fontSize={150} fill={ROJO} />
          <Node ref={contenidos[i]} opacity={0} />
          <Txt text={`0${i + 1}`} fontFamily={LETRA_GRUESA} fontSize={34} fill={'#7FA6B8'} y={alto / 2 - 40} />
        </Rect>
      ))}
    </Node>
  );
  return {
    nodo, cartas, contenidos,
    entrar: (paso = 0.18) => sequence(paso, ...cartas.map(c => all(c().opacity(1, 0.2), c().y(y, 0.4, easeOutBack)))),
    revelar: function* (i: number, contenido: Node, texto?: string) {
      contenidos[i]().add(contenido);
      if (texto) contenidos[i]().add(<Txt text={texto} fontFamily={LETRA_GRUESA} fontSize={26} fill={'white'} y={alto / 2 - 80} />);
      yield* cartas[i]().scale.x(0, 0.15);
      signos[i]().opacity(0); contenidos[i]().opacity(1);
      yield* cartas[i]().scale.x(1, 0.2, easeOutBack);
    },
    resaltar: (i: number, color = ROJO) => all(cartas[i]().scale(1.12, 0.3, easeOutBack), cartas[i]().stroke(color, 0.3)),
    salir: () => all(...cartas.map(c => c().opacity(0, 0.25))),
  };
}

/** Número gigante con una línea de texto debajo. */
export function numeroGrande(texto: string, sub = '', color = NARANJA, y = -60, tam = 170) {
  const r = createRef<Node>();
  const nodo = (
    <Node ref={r} y={y} scale={0}>
      <Txt text={texto} fontFamily={LETRA_GRUESA} fontSize={tam} fill={color} shadowColor={'rgba(0,0,0,0.5)'} shadowBlur={20} />
      {sub && <Txt text={sub} fontFamily={LETRA_GRUESA} fontSize={34} fill={'white'} y={tam * 0.62} />}
    </Node>
  );
  return {nodo, entrar: () => r().scale(1, 0.4, easeOutBack), salir: () => r().scale(0, 0.25, easeInOutCubic), ref: r};
}

/** Barras horizontales comparativas: [{etiqueta, valor 0..1, color}]. */
export function barras(items: {etiqueta: string; valor: number; color: string; texto?: string}[], y = -40, largo = 900) {
  const bs = items.map(() => createRef<Rect>());
  const nodo = (
    <Node y={y}>
      {items.map((it, i) => (
        <Node y={i * 130 - ((items.length - 1) * 130) / 2}>
          <Txt text={it.etiqueta} fontFamily={LETRA_GRUESA} fontSize={34} fill={'white'} x={-largo / 2} y={-40} offsetX={-1} />
          <Rect width={largo} height={44} radius={22} fill={'rgba(255,255,255,0.08)'} />
          <Rect ref={bs[i]} width={0} height={44} radius={22} fill={it.color} x={-largo / 2} offsetX={-1} />
          {it.texto && <Txt text={it.texto} fontFamily={LETRA_GRUESA} fontSize={30} fill={it.color} x={largo / 2 + 20} offsetX={-1} />}
        </Node>
      ))}
    </Node>
  );
  return {nodo, llenar: (paso = 0.25) => sequence(paso, ...bs.map((b, i) => b().width(largo * items[i].valor, 0.7, easeOutCubic)))};
}

/** Pirámide de "quién come a quién". capas de abajo hacia arriba. */
export function piramide(capas: string[], y = 330) {
  const cs = capas.map(() => createRef<Node>());
  const colores = ['#2C6E63', '#2B5E73', '#35506E', '#4A4672'];
  const nodo = (
    <Node>
      {capas.map((c, i) => {
        const ancho1 = 1100 - i * 240, ancho2 = 880 - i * 240, yy = y - i * 155;
        return (
          <Node ref={cs[i]} y={yy + 40} opacity={0}>
            <Line points={[[-ancho1 / 2, 70], [ancho1 / 2, 70], [ancho2 / 2, -70], [-ancho2 / 2, -70]]} closed fill={colores[i % 4]} />
            <Txt text={c} fontFamily={LETRA_GRUESA} fontSize={36} fill={'white'} />
          </Node>
        );
      })}
    </Node>
  );
  return {nodo, capa: (i: number) => all(cs[i]().opacity(1, 0.2), cs[i]().y(y - i * 155, 0.35, easeOutBack)),
    cima: y - capas.length * 155 + 40};
}

/** Recuadro rojo punteado con título y número (contador). */
export function contador(titulo: string, valor: string, y = -405) {
  const r = createRef<Rect>();
  const nodo = (
    <Rect ref={r} layout direction={'column'} alignItems={'center'} gap={4} y={y} padding={18} radius={12}
      stroke={ROJO} lineWidth={4} lineDash={[14, 10]} scale={0}>
      <Txt text={titulo} fontFamily={LETRA_GRUESA} fontSize={26} fill={'white'} />
      <Txt text={valor} fontFamily={LETRA_GRUESA} fontSize={86} fill={ROJO} />
    </Rect>
  );
  return {nodo, entrar: () => r().scale(1, 0.35, easeOutBack)};
}

/** Lista con título; tachar(i) pone una X roja y raya el texto. */
export function lista(titulo: string, items: string[], x = 0, y = -60) {
  const filas = items.map(() => createRef<Node>());
  const rayas = items.map(() => createRef<Line>());
  const cruces = items.map(() => createRef<Txt>());
  const nodo = (
    <Node x={x} y={y}>
      <Txt text={titulo} fontFamily={LETRA_GRUESA} fontSize={34} fill={NARANJA} y={-((items.length + 1) * 90) / 2} />
      {items.map((it, i) => (
        <Node ref={filas[i]} y={i * 90 - ((items.length - 1) * 90) / 2 + 20} opacity={0}>
          <Rect width={50} height={50} radius={8} stroke={'white'} lineWidth={4} x={-300} />
          <Txt ref={cruces[i]} text={'✕'} fontFamily={LETRA_GRUESA} fontSize={52} fill={ROJO} x={-300} scale={0} />
          <Txt text={it} fontFamily={LETRA_GRUESA} fontSize={40} fill={'white'} x={-250} offsetX={-1} />
          <Line ref={rayas[i]} points={[[-250, 0], [-250 + it.length * 26, 0]]} stroke={ROJO} lineWidth={6} end={0} />
        </Node>
      ))}
    </Node>
  );
  return {
    nodo,
    mostrar: (i: number) => filas[i]().opacity(1, 0.25),
    tachar: (i: number) => all(cruces[i]().scale(1, 0.3, easeOutBack), rayas[i]().end(1, 0.3)),
    marcar: (i: number) => all(cruces[i]().text('✓').fill('#7BD88F'), cruces[i]().scale(1, 0.3, easeOutBack)),
  };
}

/** Círculo dibujado "a mano" (amarillo = lo que hay, rojo = lo que falta). */
export function circuloMano(x: number, y: number, w: number, h: number, color = AMARILLO) {
  const r = createRef<Circle>();
  const nodo = <Circle ref={r} x={x} y={y} size={[w, h]} stroke={color} lineWidth={7} end={0} rotation={-20} />;
  return {nodo, dibujar: () => r().end(1, 0.45, easeOutCubic), borrar: () => r().opacity(0, 0.2), ref: r};
}

/** Documento de papel (estudio científico) que entra girando; opcionalmente con sello rojo. */
export function documento(titulo: string, linea2: string) {
  const r = createRef<Node>();
  const sello = createRef<Node>();
  const nodo = (
    <Node ref={r} rotation={-12} scale={0} y={-40}>
      <Rect width={620} height={780} fill={'#F2EAD8'} radius={6} shadowColor={'rgba(0,0,0,0.5)'} shadowBlur={30} />
      <Txt text={titulo} fontFamily={'Georgia'} fontWeight={700} fontSize={40} fill={'#2B2B2B'} y={-300} width={520} textWrap textAlign={'center'} />
      <Txt text={linea2} fontFamily={LETRA} fontSize={26} fill={'#555'} y={-200} />
      {Array.from({length: 11}, (_, i) => (
        <Rect width={i % 4 === 3 ? 320 : 500} height={12} radius={6} fill={'#CFC6B3'} y={-120 + i * 42} x={i % 4 === 3 ? -90 : 0} />
      ))}
      <Node ref={sello} scale={0} rotation={-18}>
        <Rect width={520} height={130} radius={14} stroke={ROJO} lineWidth={10} />
        <Txt text={'CASI SEGURO, FALSO'} fontFamily={LETRA_GRUESA} fontSize={44} fill={ROJO} />
      </Node>
    </Node>
  );
  return {nodo, entrar: () => all(r().scale(1, 0.45, easeOutBack), r().rotation(-4, 0.45)), sellar: () => sello().scale(1, 0.25, easeOutBack),
    salir: () => r().scale(0, 0.3)};
}

/** Balanza con dos platillos y sus textos; inclinar(grados) hacia el lado más pesado. */
export function balanza(izq: string, der: string, y = 0) {
  const brazo = createRef<Node>();
  const r = createRef<Node>();
  const plato = (x: number, texto: string) => (
    <Node x={x}>
      <Line points={[[0, 0], [-70, 160], [70, 160], [0, 0]]} stroke={'#9FB7C2'} lineWidth={4} />
      <Path data={'M -110 160 Q 0 230 110 160 Z'} fill={'#9FB7C2'} />
      <Txt text={texto} fontFamily={LETRA_GRUESA} fontSize={34} fill={x < 0 ? ROJO : NARANJA} y={250} />
    </Node>
  );
  const nodo = (
    <Node ref={r} y={y} opacity={0}>
      <Rect width={30} height={420} fill={'#9FB7C2'} y={180} radius={10} />
      <Rect width={260} height={30} fill={'#9FB7C2'} y={390} radius={10} />
      <Node ref={brazo} y={-30}>
        <Rect width={760} height={22} radius={11} fill={'#C6D6DD'} />
        {plato(-370, izq)}
        {plato(370, der)}
      </Node>
    </Node>
  );
  return {nodo, entrar: () => r().opacity(1, 0.3), inclinar: (g: number) => brazo().rotation(g, 0.8, easeOutBack)};
}

/** Recuadro tipo videojuego (arriba a la izquierda). */
export function hud(lineas: string[]) {
  const r = createRef<Rect>();
  const nodo = (
    <Rect ref={r} layout direction={'column'} gap={8} padding={20} radius={10} fill={'rgba(5,20,26,0.82)'}
      stroke={NARANJA} lineWidth={3} x={-700} y={-400} offset={[-1, -1]} scale={0}>
      {lineas.map(l => <Txt text={l} fontFamily={LETRA_GRUESA} fontSize={28} fill={'white'} />)}
    </Rect>
  );
  return {nodo, entrar: () => r().scale(1, 0.3, easeOutBack), salir: () => r().scale(0, 0.2)};
}

/** Silueta de persona (para comparar tamaños). alto en píxeles. */
export function Persona({alto = 300, color = '#1B2A33', x = 0, y = 0}: {alto?: number; color?: string; x?: number; y?: number}) {
  const k = alto / 300;
  return (
    <Node x={x} y={y} scale={k}>
      <Circle size={46} fill={color} y={-275} />
      <Path fill={color} data={'M -32 -245 C -46 -240, -52 -200, -50 -150 L -46 -60 L -36 -60 L -30 0 L -8 0 L -4 -110 L 4 -110 L 8 0 L 30 0 L 36 -60 L 46 -60 L 50 -150 C 52 -200, 46 -240, 32 -245 Z'} />
    </Node>
  );
}

/** Logo del canal: dos colmillos rojos en un círculo. */
export function Logo({tam = 200}: {tam?: number}) {
  const k = tam / 200;
  return (
    <Node scale={k}>
      <Circle size={200} fill={'#1A0E0C'} stroke={'#C62828'} lineWidth={10} />
      <Path fill={'#E53935'} data={'M -50 -40 C -40 -10, -30 30, -10 70 C -18 30, -20 0, -14 -40 Z'} />
      <Path fill={'#E53935'} data={'M 50 -40 C 40 -10, 30 30, 10 70 C 18 30, 20 0, 14 -40 Z'} />
      <Rect width={120} height={16} radius={8} fill={'#E53935'} y={-46} />
    </Node>
  );
}

/** Pequeño mapa de América hecho con polígonos simples. resaltar: 'sur' | 'norte'. */
export function MapaAmerica({resaltar}: {resaltar?: 'sur' | 'norte'}) {
  const norte = [[-330, -420], [-170, -470], [10, -455], [160, -400], [210, -330], [160, -270], [120, -200], [40, -150],
    [10, -80], [-20, -10], [-70, 40], [-60, 80], [-110, 40], [-150, -20], [-230, -90], [-290, -170], [-350, -260], [-380, -350]];
  const centro = [[-60, 80], [-20, 110], [10, 150], [40, 175], [20, 190], [-30, 150], [-80, 110]];
  const sur = [[40, 175], [120, 170], [210, 210], [300, 270], [330, 330], [280, 410], [220, 470], [160, 560], [120, 640],
    [90, 700], [70, 690], [80, 600], [70, 500], [30, 420], [10, 340], [0, 260], [20, 200]];
  const c = (z: string) => (resaltar === z ? '#E2B25A' : '#6E8C7E');
  return (
    <Node>
      <Line points={norte as [number, number][]} closed fill={c('norte')} stroke={'#24323A'} lineWidth={4} />
      <Line points={centro as [number, number][]} closed fill={'#6E8C7E'} stroke={'#24323A'} lineWidth={4} />
      <Line points={sur as [number, number][]} closed fill={c('sur')} stroke={'#24323A'} lineWidth={4} />
    </Node>
  );
}

/** Caja de comentario falsa ("¿Qué animal sigue?"). */
export function cajaComentario() {
  const r = createRef<Node>();
  const nodo = (
    <Node ref={r} scale={0} y={-40}>
      <Txt text={'¿QUÉ ANIMAL SIGUE?'} fontFamily={LETRA_GRUESA} fontSize={64} fill={NARANJA} y={-230} />
      <Rect width={900} height={260} radius={20} fill={'#F4F1EA'}>
        <Txt text={'Comentarios'} fontFamily={LETRA_GRUESA} fontSize={30} fill={'#333'} x={-300} y={-80} />
        <Circle size={70} fill={'#C62828'} x={-370} y={20} />
        <Txt text={'¡El megalodón!'} fontFamily={LETRA} fontSize={40} fill={'#222'} x={-300} y={20} offsetX={-1} />
        <Rect width={780} height={4} fill={'#DDD'} y={90} />
      </Rect>
    </Node>
  );
  return {nodo, entrar: () => r().scale(1, 0.4, easeOutBack)};
}

/** Pantalla final "MIRA ESTE VIDEO" con el logo. */
export function pantallaFinal() {
  const r = createRef<Node>();
  const nodo = (
    <Node ref={r} opacity={0}>
      <Node x={-560} y={-60}><Logo tam={180} /></Node>
      <Txt text={'MIRA ESTE'} fontFamily={LETRA_GRUESA} fontSize={70} fill={'white'} x={-560} y={110} />
      <Txt text={'VIDEO ▶'} fontFamily={LETRA_GRUESA} fontSize={70} fill={NARANJA} x={-560} y={190} />
      <Rect width={720} height={405} radius={14} stroke={'#9FB7C2'} lineWidth={5} lineDash={[18, 12]} x={330} y={0} />
    </Node>
  );
  return {nodo, entrar: () => r().opacity(1, 0.5)};
}

export const espera = waitFor;
