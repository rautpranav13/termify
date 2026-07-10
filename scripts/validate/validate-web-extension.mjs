import { readFile, stat } from 'node:fs/promises';

const WEB_BUNDLE_BUDGET_BYTES = 500 * 1024;
const NODE_BUILTIN_PATTERNS = [
  /\bnode:/u,
  /\brequire\(["'](?:fs|path|os|child_process|net|tls|http|https|crypto)["']\)/u
];

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const packageJson = JSON.parse(await readFile('package.json', 'utf8'));
assert(
  packageJson.browser === './dist/web/extension.js',
  'package.json must declare the web bundle.'
);
assert(packageJson.main === './dist/extension.js', 'package.json must declare the desktop bundle.');

const bundle = await readFile('dist/web/extension.js', 'utf8');
const bundleStats = await stat('dist/web/extension.js');
assert(
  bundleStats.size <= WEB_BUNDLE_BUDGET_BYTES,
  `dist/web/extension.js is ${bundleStats.size} bytes, exceeding ${WEB_BUNDLE_BUDGET_BYTES} bytes.`
);

for (const pattern of NODE_BUILTIN_PATTERNS) {
  assert(!pattern.test(bundle), `Web bundle contains Node-only dependency pattern ${pattern}.`);
}

const activationEvents = packageJson.activationEvents;
assert(Array.isArray(activationEvents), 'package.json activationEvents must be an array.');
for (const activationEvent of activationEvents) {
  assert(
    typeof activationEvent === 'string' && activationEvent.startsWith('onCommand:termify.'),
    `Web-compatible activation must stay command-scoped, found ${String(activationEvent)}.`
  );
}

console.log(
  JSON.stringify(
    {
      webBundleBytes: bundleStats.size,
      activationEvents: activationEvents.length
    },
    null,
    2
  )
);
