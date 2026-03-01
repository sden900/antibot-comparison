# Anti-Bot Comparison

Benchmark comparing six browser automation tools against [CreepJS](https://abrahamjuliot.github.io/creepjs/), a browser fingerprinting test page that reports **headless** and **stealth** detection ratings.

Each tool is tested twice — once in true headless mode and once running headful inside a virtual X display (Xvfb), giving **12 runs** total.

## Tools compared

| Runner | Package | Notes |
|--------|---------|-------|
| Vanilla Puppeteer | `puppeteer` | No anti-detection |
| Puppeteer + Stealth | `puppeteer-extra` + `puppeteer-extra-plugin-stealth` | Patches WebDriver / automation fingerprints |
| Rebrowser Puppeteer | `rebrowser-puppeteer` | Patches CDP `Runtime.enable` leak |
| Vanilla Playwright | `playwright` | No anti-detection |
| Patchright | `patchright` | Patched Playwright fork; removes CDP-level automation signals |
| Camoufox | `camoufox-js` | Firefox fork with built-in fingerprint spoofing (UA, fonts, WebGL, locale) |

## Requirements

- Node.js 18+
- Xvfb (`sudo apt install xvfb` on Debian/Ubuntu)
- Camoufox browser binary (downloaded separately, see below)

## Setup

```bash
npm install

# Install Chromium for Playwright and Patchright
npx playwright install chromium
npx patchright install chromium

# Download the Camoufox browser binary
npx camoufox-js fetch
```

## Usage

```bash
# Run all 12 tests sequentially
npm run compare          # or: node compare.js

# Run a single runner in isolation
npm run vanilla
npm run stealth
npm run rebrowser
npm run playwright
npm run patchright
npm run camoufox
```

## Output

Screenshots and results are saved under `results/`:

```
results/
├── headless/          # headless mode screenshots
│   ├── puppeteer.png
│   ├── stealth.png
│   ├── rebrowser.png
│   ├── playwright.png
│   ├── patchright.png
│   └── camoufox.png
├── virtual/           # Xvfb headful screenshots
│   └── ...
└── results.json       # all scores in machine-readable form
```

`results.json` contains the timestamp, test URL, and for each runner: its headless rating, stealth rating, elapsed time, and user agent string.

## Project structure

```
compare.js          — orchestrates all 12 runners, prints summary, writes results.json
runners/
  shared.js         — shared constants, getUserAgent(), extractResults(), withXvfb()
  vanilla.js        — Vanilla Puppeteer
  stealth.js        — Puppeteer + Stealth plugin
  rebrowser.js      — Rebrowser Puppeteer
  playwright.js     — Vanilla Playwright
  patchright.js     — Patchright
  camoufox.js       — Camoufox
```
