import {makeProject} from '@revideo/core';
import vector from './scenes/vector';

export default makeProject({
  scenes: [vector],
  settings: {shared: {size: {x: 1920, y: 1080}, background: '#071218'}},
});
