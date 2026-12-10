import {makeProject} from '@revideo/core';
import escena from '../scenes/mg-prueba';

export default makeProject({scenes: [escena], settings: {shared: {size: {x: 1920, y: 1080}, background: '#1C2A33'}}});
