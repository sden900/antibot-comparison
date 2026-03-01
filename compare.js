/**
 * Anti-bot comparison:
 *   Puppeteer:  vanilla | stealth plugin | rebrowser-puppeteer
 *   Playwright: vanilla | patchright
 *   Firefox:    camoufox
 *   … each in headless mode AND virtual headful mode (Xvfb)
 * Test site: https://abrahamjuliot.github.io/creepjs/
 *
 * Usage:
 *   node compare.js              — run all twelve
 *   node runners/vanilla.js      — run one in isolation
 */
const path = require('path');
const fs   = require('fs');

const { run: runVanilla    } = require('./runners/vanilla');
const { run: runStealth    } = require('./runners/stealth');
const { run: runRebrowser  } = require('./runners/rebrowser');
const { run: runPlaywright } = require('./runners/playwright');
const { run: runPatchright } = require('./runners/patchright');
const { run: runCamoufox   } = require('./runners/camoufox');
const { withXvfb           } = require('./runners/shared');

const RESULTS_DIR     = path.join(__dirname, 'results');
const HEADLESS_DIR    = path.join(RESULTS_DIR, 'headless');
const VIRTUAL_DIR     = path.join(RESULTS_DIR, 'virtual');

const RUNNERS = [
    // ── Headless ──────────────────────────────────────────────────────────
    { name: 'Vanilla Puppeteer',          dir: HEADLESS_DIR, run: (s) => runVanilla(s),                                    screenshot: 'puppeteer.png'  },
    { name: 'Puppeteer + Stealth',        dir: HEADLESS_DIR, run: (s) => runStealth(s),                                    screenshot: 'stealth.png'    },
    { name: 'Rebrowser Puppeteer',        dir: HEADLESS_DIR, run: (s) => runRebrowser(s),                                  screenshot: 'rebrowser.png'  },
    { name: 'Vanilla Playwright',         dir: HEADLESS_DIR, run: (s) => runPlaywright(s),                                 screenshot: 'playwright.png' },
    { name: 'Patchright',                 dir: HEADLESS_DIR, run: (s) => runPatchright(s),                                 screenshot: 'patchright.png' },
    { name: 'Camoufox',                   dir: HEADLESS_DIR, run: (s) => runCamoufox(s),                                   screenshot: 'camoufox.png'   },
    // ── Virtual headful (Xvfb) ────────────────────────────────────────────
    { name: 'Vanilla Puppeteer [Xvfb]',  dir: VIRTUAL_DIR,  run: (s) => withXvfb(() => runVanilla(s,    { headless: false })), screenshot: 'puppeteer.png'  },
    { name: 'Puppeteer + Stealth [Xvfb]',dir: VIRTUAL_DIR,  run: (s) => withXvfb(() => runStealth(s,    { headless: false })), screenshot: 'stealth.png'    },
    { name: 'Rebrowser [Xvfb]',          dir: VIRTUAL_DIR,  run: (s) => withXvfb(() => runRebrowser(s,  { headless: false })), screenshot: 'rebrowser.png'  },
    { name: 'Playwright [Xvfb]',         dir: VIRTUAL_DIR,  run: (s) => withXvfb(() => runPlaywright(s, { headless: false })), screenshot: 'playwright.png' },
    { name: 'Patchright [Xvfb]',         dir: VIRTUAL_DIR,  run: (s) => withXvfb(() => runPatchright(s, { headless: false })), screenshot: 'patchright.png' },
    { name: 'Camoufox [virtual]',        dir: VIRTUAL_DIR,  run: (s) => runCamoufox(s, { headless: false }),                   screenshot: 'camoufox.png'   },
];

async function main() {
    fs.mkdirSync(HEADLESS_DIR, { recursive: true });
    fs.mkdirSync(VIRTUAL_DIR,  { recursive: true });

    const results = [];

    for (const runner of RUNNERS) {
        console.log(`\n[${runner.name}] Starting...`);
        const start = Date.now();
        const screenshotPath = path.join(runner.dir, runner.screenshot);
        const screenshotRel  = path.relative(__dirname, screenshotPath);
        try {
            const result = await runner.run(screenshotPath);
            const elapsed = ((Date.now() - start) / 1000).toFixed(1);
            results.push({ name: runner.name, elapsed, ...result });
            console.log(`[${runner.name}] Done in ${elapsed}s  →  ${screenshotRel}`);
        } catch (err) {
            const elapsed = ((Date.now() - start) / 1000).toFixed(1);
            results.push({ name: runner.name, elapsed, error: err.message });
            console.error(`[${runner.name}] ERROR after ${elapsed}s: ${err.message}`);
        }

    }

    saveResults(results);
    printSummary(results);
}

function saveResults(results) {
    const jsonPath = path.join(RESULTS_DIR, 'results.json');
    const payload = {
        timestamp: new Date().toISOString(),
        url: require('./runners/shared').BOT_DETECTOR_URL,
        results,
    };
    fs.writeFileSync(jsonPath, JSON.stringify(payload, null, 2));
    console.log(`\nResults saved → ${path.relative(__dirname, jsonPath)}`);
}

function printSummary(results) {
    const W = 60;
    const line = '═'.repeat(W);

    console.log(`\n${line}`);
    console.log('  ANTI-BOT COMPARISON — SUMMARY');
    console.log(line);

    for (const r of results) {
        console.log(`\n  ${r.name}  (${r.elapsed}s)`);
        if (r.userAgent) console.log(`  UA: ${r.userAgent}`);
        if (r.error) {
            console.log(`  ERROR: ${r.error}`);
        } else {
            console.log(`  Headless Rating: ${r.headlessRating ?? '(not found)'}`);
            console.log(`  Stealth Rating:  ${r.stealthRating  ?? '(not found)'}`);
        }
    }

    console.log(`\n${line}`);
    console.log(`Screenshots → ${HEADLESS_DIR}`);
    console.log(`             ${VIRTUAL_DIR}`);
    console.log(line + '\n');
}

main().catch(err => {
    console.error('Fatal:', err);
    process.exit(1);
});
