const UserAgent = require('user-agents');
const Xvfb = require('xvfb');

const BOT_DETECTOR_URL = 'https://abrahamjuliot.github.io/creepjs/';
const WAIT_MS = 8000;

/** Returns a random desktop user-agent string. */
function getUserAgent() {
    return "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36";
    //return new UserAgent({ deviceCategory: 'desktop' }).toString();
}

/**
 * Extracts headless and stealth ratings from CreepJS.
 * Returns { headlessRating: string|null, stealthRating: string|null }
 */
async function extractResults(page) {
    return page.evaluate(() => {
        function extractPct(selector) {
            const el = document.querySelector(selector);
            const text = el ? el.textContent : '';
            const match = text.match(/\d+(?:\.\d+)?%/);
            return match ? match[0] : null;
        }
        return {
            headlessRating: extractPct('.headless-rating'),
            stealthRating:  extractPct('.stealth-rating'),
        };
    });
}

/**
 * Runs fn() with a virtual X display active so browsers can launch headful.
 * The xvfb package sets process.env.DISPLAY automatically.
 */
async function withXvfb(fn) {
    const xvfb = new Xvfb({ silent: true, xvfb_args: ['-screen', '0', '1280x900x24'] });
    await new Promise((resolve, reject) => xvfb.start(e => e ? reject(e) : resolve()));
    try {
        return await fn();
    } finally {
        await new Promise((resolve, reject) => xvfb.stop(e => e ? reject(e) : resolve()));
    }
}

module.exports = { BOT_DETECTOR_URL, WAIT_MS, getUserAgent, extractResults, withXvfb };
