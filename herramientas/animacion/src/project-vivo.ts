import {makeProject} from '@revideo/core';
import vivo from './scenes/vivo';

export default makeProject({
  scenes: [vivo],
  settings: {shared: {size: {x: 1920, y: 1080}, background: '#071218'}},
});
