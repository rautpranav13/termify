import { runTests } from '@vscode/test-web';

await import('./validate/validate-web-extension.mjs');

await runTests({
  extensionDevelopmentPath: process.cwd(),
  browserType: 'chromium',
  quality: 'stable',
  extensionTestsPath: new URL('../dist/test/web/index.js', import.meta.url).pathname,
  headless: true
});
