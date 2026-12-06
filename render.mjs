// Screenshot the front page: index.html -> entry.png at 1024x1024.
// Usage: node render.mjs [output.png]
import { chromium } from 'playwright-core';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const TARGET = process.argv[2] || join(HERE, 'entry.png');
const SIZE = 1024;

// Playwright keeps its Chromium builds under ~/.cache/ms-playwright;
// pick the first runnable binary among the known layouts.
function chromiumPath() {
  const root = join(homedir(), '.cache', 'ms-playwright');
  const builds = readdirSync(root).filter((name) => name.startsWith('chromium'));
  for (const build of builds) {
    for (const rel of ['chrome-linux/chrome', 'chrome-linux/headless_shell']) {
      const candidate = join(root, build, rel);
      if (existsSync(candidate)) return candidate;
    }
  }
  throw new Error(`no Chromium build found under ${root}`);
}

async function shoot() {
  const browser = await chromium.launch({
    executablePath: chromiumPath(),
    args: ['--no-sandbox'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: SIZE, height: SIZE },
      deviceScaleFactor: 1,
    });
    await page.goto('file://' + join(HERE, 'index.html'));
    await page.waitForTimeout(500);
    await page.screenshot({ path: TARGET, type: 'png' });
  } finally {
    await browser.close();
  }
  console.log('wrote', TARGET, statSync(TARGET).size, 'bytes');
}

await shoot();
