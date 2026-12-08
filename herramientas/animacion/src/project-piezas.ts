import {makeProject} from '@revideo/core';
import piezas from './scenes/piezas';

export default makeProject({
  scenes: [piezas],
  settings: {shared: {size: {x: 1920, y: 1080}, background: '#071218'}},
});
