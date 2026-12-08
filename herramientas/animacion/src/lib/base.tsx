// Piezas comunes: tiempos de la voz, reloj de la escena y subtítulos automáticos.
import {Node, Rect, Txt, View2D} from '@revideo/2d';
import {all, createRef, createSignal, easeOutBack, SimpleSignal, ThreadGenerator, waitFor} from '@revideo/core';
import datos from '../datos/palabras.json';

export type Palabra = {w: string; s: number; e: number};
export const PALABRAS: Palabra[] = datos.palabras;
export const DURACION_VOZ: number = datos.duracion;

export const NARANJA = '#F6AF58';
export const ROJO = '#ED6254';
export const AMARILLO = '#F5D76E';
export const LETRA = 'Arial';
export const LETRA_GRUESA = 'Arial Black';

export const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

/** Segundo (absoluto, en la voz) en que se empieza a decir una frase, buscando desde "desde". */
export function cuando(frase: string, desde = 0): number {
  const f = frase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = 0; i < PALABRAS.length; i++) {
    if (PALABRAS[i].s < desde) continue;
    let ok = true;
    for (let k = 0; k < f.length && ok; k++) ok = norm(PALABRAS[i + k]?.w ?? '') === f[k];
    if (ok) return PALABRAS[i].s;
  }
  throw new Error('No encontré en la voz: ' + frase);
}

/** Reloj de una escena: T() es el segundo absoluto de la voz. */
export function reloj(inicio: number): SimpleSignal<number> {
  return createSignal(inicio);
}

/** Ejecuta una animación en un segundo absoluto de la voz (la escena empieza en "inicio"). */
export function* en(inicio: number, segundo: number, accion: () => ThreadGenerator | void): ThreadGenerator {
  yield* waitFor(Math.max(0, segundo - inicio));
  const r = accion();
  if (r) yield* r;
}

// ---------------- Subtítulos automáticos (como ApexMorph) ----------------
const VACIAS = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'que', 'y', 'a', 'en', 'con',
  'por', 'para', 'se', 'su', 'sus', 'tu', 'tus', 'te', 'lo', 'le', 'es', 'era', 'mas', 'muy', 'como', 'pero', 'no', 'si',
  'ya', 'al', 'o', 'esto', 'esta', 'este', 'eso', 'esa', 'ese', 'hay', 'tan', 'sin', 'sobre', 'entre', 'hasta', 'hoy',
  'cada', 'todo', 'toda', 'todos', 'todas', 'otro', 'otra', 'otros', 'aqui', 'ahi', 'asi', 'bien', 'solo', 'puede', 'pueden',
  'tenia', 'tiene', 'tienes', 'tener', 'hace', 'sea', 'fue', 'son', 'estaba', 'eres', 'esos', 'esas', 'nos', 'mismo', 'misma']);
const PELIGRO = new Set(['peligroso', 'armas', 'herida', 'rompian', 'roto', 'partido', 'suicidio', 'sangre', 'muerte', 'mata',
  'matar', 'desaparecio', 'extinguieron', 'golpe', 'garras', 'cobarde', 'retroceder', 'huir', 'media', 'vuelta', 'apunalador',
  'carne', 'colmillo', 'agujero', 'pelea', 'pelear', 'dano', 'peligrosa', 'atacar', 'robarles']);

type Linea = {palabras: Palabra[]; clave: number; roja: boolean; inicio: number; fin: number};

function armarLineas(inicio: number, fin: number): Linea[] {
  const ws = PALABRAS.filter(p => p.s >= inicio && p.s < fin);
  const lineas: Linea[] = [];
  let actual: Palabra[] = [];
  const cerrar = () => {
    if (!actual.length) return;
    let clave = -1;
    actual.forEach((p, i) => {
      const n = norm(p.w);
      if (/^\d/.test(n)) clave = i;
      else if (clave < 0 || !/^\d/.test(norm(actual[clave].w))) {
        if (n.length >= 4 && !VACIAS.has(n)) clave = i;
      }
    });
    if (clave < 0) clave = actual.length - 1;
    const roja = PELIGRO.has(norm(actual[clave].w));
    lineas.push({palabras: actual, clave, roja, inicio: actual[0].s, fin: actual[actual.length - 1].e});
    actual = [];
  };
  ws.forEach((p, i) => {
    const prev = ws[i - 1];
    if (prev && (actual.length >= 5 || (actual.length >= 2 && /[.,;:?!]$/.test(prev.w)) || p.s - prev.e > 0.6)) cerrar();
    actual.push(p);
  });
  cerrar();
  // Cada línea queda visible hasta que empieza la siguiente (como mucho 0,8 s después de su última palabra).
  lineas.forEach((l, i) => {
    const sig = lineas[i + 1];
    l.fin = Math.min(sig ? sig.inicio : fin, l.fin + 0.8);
  });
  return lineas;
}

const limpia = (w: string) => w.replace(/^[¿¡"'(]+|[.,;:?!"')]+$/g, '');

/** Agrega los subtítulos de un tramo de la voz y devuelve la animación que los muestra. */
export function subtitulos(view: View2D, inicio: number, fin: number, y = 455): ThreadGenerator {
  const lineas = armarLineas(inicio, fin);
  const cajas = lineas.map(() => createRef<Rect>());
  const textos = lineas.map(l => l.palabras.map(() => createRef<Txt>()));
  const capa = (
    <Node>
      {lineas.map((l, i) => (
        <Rect ref={cajas[i]} layout direction={'row'} alignItems={'end'} gap={16} y={y} opacity={0}
          shadowColor={'rgba(0,0,0,0.55)'} shadowBlur={14}>
          {l.palabras.map((p, j) => {
            const esClave = j === l.clave;
            return (
              <Txt ref={textos[i][j]} text={esClave ? limpia(p.w).toUpperCase() : limpia(p.w).toLowerCase()}
                fontFamily={esClave ? LETRA_GRUESA : LETRA} fontSize={esClave ? 64 : 44}
                fill={esClave ? (l.roja ? ROJO : NARANJA) : 'white'} opacity={0} scale={0.7} />
            );
          })}
        </Rect>
      ))}
    </Node>
  );
  view.add(capa);
  return (function* () {
    const hilos: ThreadGenerator[] = [];
    lineas.forEach((l, i) => {
      hilos.push(en(inicio, l.inicio, () => void cajas[i]().opacity(1)));
      l.palabras.forEach((p, j) => {
        hilos.push(en(inicio, p.s, function* () {
          const t = textos[i][j]();
          t.opacity(1);
          yield* t.scale(1, 0.18, easeOutBack);
        }));
      });
      hilos.push(en(inicio, l.fin, () => void cajas[i]().opacity(0)));
    });
    yield* all(...hilos);
  })();
}
