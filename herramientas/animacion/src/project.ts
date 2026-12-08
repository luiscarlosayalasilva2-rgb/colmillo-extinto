import {makeProject} from '@revideo/core';
import gancho from './scenes/gancho';

export default makeProject({
  scenes: [gancho],
  settings: {
    shared: {size: {x: 1920, y: 1080}, background: '#071218'},
  },
});
