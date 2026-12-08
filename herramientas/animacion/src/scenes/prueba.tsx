// Prueba de estilo: fondo, "animal" provisional y palabra clave, como en ApexMorph.
import {Circle, Gradient, makeScene2D, Rect, Txt} from '@revideo/2d';
import {all, createRef, easeOutCubic, waitFor} from '@revideo/core';

const NARANJA = '#F6AF58';

export default makeScene2D('prueba', function* (view) {
  // Fondo: degradado de azul petróleo a casi negro, con bordes oscuros.
  view.add(
    <Rect
      width={1920}
      height={1080}
      fill={new Gradient({
        type: 'radial',
        from: [0, -200],
        to: [0, -200],
        r0: 0,
        r1: 1300,
        stops: [
          {offset: 0, color: '#1D5166'},
          {offset: 0.6, color: '#0B2631'},
          {offset: 1, color: '#000608'},
        ],
      })}
    />,
  );

  // "Animal" provisional (luego será el dibujo del dientes de sable).
  const animal = createRef<Circle>();
  view.add(<Circle ref={animal} size={[520, 260]} fill={'#C9873E'} x={-1300} y={40} />);

  // Subtítulo con la palabra clave en naranja.
  const chica = createRef<Txt>();
  const clave = createRef<Txt>();
  view.add(
    <Rect layout direction={'row'} gap={18} alignItems={'end'} y={430}>
      <Txt ref={chica} text={'hace'} fill={'white'} fontFamily={'Arial'} fontSize={44} opacity={0} />
      <Txt ref={clave} text={'20.000 AÑOS'} fill={NARANJA} fontFamily={'Arial Black'} fontSize={64} opacity={0} />
    </Rect>,
  );

  yield* animal().x(0, 1.4, easeOutCubic);
  yield* chica().opacity(1, 0.15);
  yield* waitFor(0.3);
  yield* all(clave().opacity(1, 0.15), animal().scale(1.08, 0.6));
  yield* waitFor(1.5);
});
