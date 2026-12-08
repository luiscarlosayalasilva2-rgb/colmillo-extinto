import {Circle, makeScene2D} from '@revideo/2d';
import {createRef} from '@revideo/core';

export default makeScene2D('minima', function* (view) {
  const c = createRef<Circle>();
  view.add(<Circle ref={c} size={200} fill={'#F6AF58'} x={-400} />);
  yield* c().x(400, 1);
});
