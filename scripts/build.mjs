import * as esbuild from 'esbuild';

const production = process.argv.includes('--production');

const shared = {
  bundle: true,
  external: ['vscode'],
  format: 'cjs',
  logLevel: 'info',
  minify: production,
  platform: 'node',
  sourcemap: !production,
  sourcesContent: false,
  target: 'node18'
};

await Promise.all([
  esbuild.build({
    ...shared,
    entryPoints: ['src/extension.ts'],
    outfile: 'dist/extension.js'
  }),
  esbuild.build({
    ...shared,
    entryPoints: ['src/extension.ts'],
    outfile: 'dist/web/extension.js',
    platform: 'browser'
  }),
  esbuild.build({
    ...shared,
    entryPoints: ['test/integration/index.ts'],
    outfile: 'dist/test/integration/index.js'
  }),
  esbuild.build({
    ...shared,
    entryPoints: ['test/web/index.ts'],
    outfile: 'dist/test/web/index.js',
    platform: 'browser'
  })
]);
