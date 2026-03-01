/**
 * Runner: Camoufox
 * Camoufox is a hardened, anti-fingerprinting Firefox fork controlled via
 * Playwright. It generates its own realistic fingerprint (UA, screen, fonts,
 * WebGL, locale, etc.) through fingerprint-generator, so we do NOT override
 * the user agent — instead we read back what the browser chose.
 *
 * Note: camoufox-js is ESM-only; we load it via dynamic import().
 */
const path = require('path');
const { BOT_DETECTOR_URL, WAIT_MS, extractResults } = require('./shared');

async function run(screenshotPath, { headless = true } = {}) {
    const { Camoufox } = await import('camoufox-js');

    const browser = await Camoufox({
        headless: headless ? true : 'virtual',
        window: [1280, 900],
    });

    const page = await browser.newPage();

    try {
        await page.goto(BOT_DETECTOR_URL, { waitUntil: 'load', timeout: 30000 });
        await page.waitForTimeout(WAIT_MS);

        const [results, ua] = await Promise.all([
            extractResults(page),
            page.evaluate(() => navigator.userAgent),
        ]);

        if (screenshotPath) {
            await page.screenshot({ path: screenshotPath, fullPage: true });
        }
        return { ...results, userAgent: ua };
    } finally {
        await browser.close();
    }
}

if (require.main === module) {
    const out = path.join(__dirname, '../results/camoufox.png');
    run(out)
        .then(r => { console.log('Camoufox results:'); console.dir(r, { depth: null }); })
        .catch(console.error);
}

module.exports = { run };
