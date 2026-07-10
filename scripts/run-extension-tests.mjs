import { runTests } from '@vscode/test-electron';

await runTests({
  extensionDevelopmentPath: process.cwd(),
  extensionTestsPath: new URL('../dist/test/integration/index.js', import.meta.url).pathname
});
