/**
 * Runner: Vanilla Puppeteer
 * Plain puppeteer with no anti-detection measures.
 */
const puppeteer = require('puppeteer');
const path = require('path');
const { BOT_DETECTOR_URL, WAIT_MS, getUserAgent, extractResults } = require('./shared');

async function run(screenshotPath, { headless = true } = {}) {
    const ua = getUserAgent();
    const browser = await puppeteer.launch({ headless });
    const page = await browser.newPage();

    try {
        await page.setViewport({ width: 1280, height: 900 });
        await page.setUserAgent(ua);
        await page.goto(BOT_DETECTOR_URL, { waitUntil: 'networkidle2', timeout: 30000 });
        await new Promise(resolve => setTimeout(resolve, WAIT_MS));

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
    const out = path.join(__dirname, '../results/vanilla.png');
    run(out)
        .then(r => { console.log('Vanilla results:'); console.dir(r, { depth: null }); })
        .catch(console.error);
}

module.exports = { run };
