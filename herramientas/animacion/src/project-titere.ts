import {makeProject} from '@revideo/core';
import titere from './scenes/titere';

export default makeProject({
  scenes: [titere],
  settings: {shared: {size: {x: 1920, y: 1080}, background: '#071218'}},
});
