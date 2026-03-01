/**
 * Runner: Puppeteer + Stealth Plugin
 * puppeteer-extra with the stealth plugin applied.
 * The stealth plugin patches many WebDriver/automation fingerprints.
 */
const puppeteerExtra = require('puppeteer-extra');
const StealthPlugin  = require('puppeteer-extra-plugin-stealth');
const path = require('path');
const { BOT_DETECTOR_URL, WAIT_MS, getUserAgent, extractResults } = require('./shared');

puppeteerExtra.use(StealthPlugin());

async function run(screenshotPath, { headless = true } = {}) {
    const ua = getUserAgent();
    const browser = await puppeteerExtra.launch({ headless });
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
    const out = path.join(__dirname, '../results/stealth.png');
    run(out)
        .then(r => { console.log('Stealth results:'); console.dir(r, { depth: null }); })
        .catch(console.error);
}

module.exports = { run };
