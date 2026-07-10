import { stat } from 'node:fs/promises';

const BUNDLE_BUDGET_BYTES = 500 * 1024;
const ICON_FONT_BUDGET_BYTES = 128 * 1024;

function assertBudget(name, size, budget) {
  if (size > budget) {
    throw new Error(`${name} is ${size} bytes, exceeding budget ${budget} bytes.`);
  }
}

const extension = await stat('dist/extension.js');
const web = await stat('dist/web/extension.js');
const iconFont = await stat('assets/icons/generated/termify-devicons.woff');

assertBudget('dist/extension.js', extension.size, BUNDLE_BUDGET_BYTES);
assertBudget('dist/web/extension.js', web.size, BUNDLE_BUDGET_BYTES);
assertBudget('termify-devicons.woff', iconFont.size, ICON_FONT_BUDGET_BYTES);

console.log(
  JSON.stringify(
    {
      extensionBundleBytes: extension.size,
      webBundleBytes: web.size,
      iconFontBytes: iconFont.size
    },
    null,
    2
  )
);
