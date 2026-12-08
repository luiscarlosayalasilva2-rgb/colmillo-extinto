// Crea el video sin abrir el editor. Uso: npm run render
process.env.DISABLE_TELEMETRY = 'true'; // no enviar datos de uso a Revideo

const {renderVideo} = await import('@revideo/renderer');
const archivo = await renderVideo({
  projectFile: process.argv[3] ?? './src/project.ts',
  settings: {
    outFile: (process.argv[2] ?? 'video') + '.mp4' as `${string}.mp4`,
    outDir: './salida',
    logProgress: true,
    // Chrome ligero: con el Chrome normal el render se congela en Windows.
    puppeteer: {headless: 'shell'},
  },
});
console.log('Video listo:', archivo);
