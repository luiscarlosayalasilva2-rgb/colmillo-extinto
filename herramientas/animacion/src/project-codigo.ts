import {makeProject} from '@revideo/core';
import codigo from './scenes/codigo';

export default makeProject({
  scenes: [codigo],
  settings: {shared: {size: {x: 1920, y: 1080}, background: '#071218'}},
});
