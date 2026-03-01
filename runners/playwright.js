/**
 * Runner: Vanilla Playwright (Chromium)
 * Standard playwright with no anti-detection measures.
 */
const { chromium } = require('playwright');
const path = require('path');
const { BOT_DETECTOR_URL, WAIT_MS, getUserAgent, extractResults } = require('./shared');

async function run(screenshotPath, { headless = true } = {}) {
    const ua = getUserAgent();
    const browser = await chromium.launch({ headless });
    const context = await browser.newContext({
        userAgent: ua,
        viewport: { width: 1280, height: 900 },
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
    const out = path.join(__dirname, '../results/playwright.png');
    run(out)
        .then(r => { console.log('Playwright results:'); console.dir(r, { depth: null }); })
        .catch(console.error);
}

module.exports = { run };
