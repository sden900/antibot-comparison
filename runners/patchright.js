/**
 * Runner: Patchright (Chromium)
 * Patchright is a patched fork of Playwright that removes automation
 * signals at the CDP level (similar to rebrowser-puppeteer for Playwright).
 */
const { chromium } = require('patchright');
const path = require('path');
const { BOT_DETECTOR_URL, WAIT_MS, getUserAgent, extractResults } = require('./shared');

async function run(screenshotPath, { headless = true } = {}) {
    const ua = getUserAgent();
    const browser = await chromium.launch({ headless });
    const context = await browser.newContext({
        userAgent: ua,
        viewport: { width: 1280, height: 960 },
    });
    const page = await context.newPage();

    try {
        await page.goto(BOT_DETECTOR_URL, { waitUntil: 'load', timeout: 30000 });
        await page.waitForTimeout(WAIT_MS);

        const results = await extractResults(page);
        if (screenshotPath) {
            await page.screenshot({ path: screenshotPath, fullPage: true });
        }
        return { ...results, userAgent: ua };
    } finally {
        await browser.close();
    }
}

if (require.main === module) {
    const out = path.join(__dirname, '../results/patchright.png');
    run(out)
        .then(r => { console.log('Patchright results:'); console.dir(r, { depth: null }); })
        .catch(console.error);
}

module.exports = { run };
