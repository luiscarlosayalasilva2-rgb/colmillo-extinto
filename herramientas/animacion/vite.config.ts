import {defineConfig} from 'vite';
import revideo from '@revideo/vite-plugin';

// Editor visual de Revideo (npm run editor). La telemetría se apaga con DISABLE_TELEMETRY=true.
export default defineConfig({
  plugins: [revideo({project: './src/project.ts'})],
});
