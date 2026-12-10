
const environments = {
    qa: 'https://www.saucedemo.com/',
    staging: 'https://www.saucedemo.com/',
    production: 'https://www.saucedemo.com/'
};

const selectedEnvironment = process.env.TEST_ENV || 'qa';
const browserName = (process.env.BROWSER || 'chromium').toLowerCase();

const baseUrl = environments[selectedEnvironment];

if (!baseUrl) {
    throw new Error(
        `Invalid environment: ${selectedEnvironment}. Choose qa, staging, or production.`
    );
}

const supportedBrowsers = ['chromium', 'firefox', 'webkit', 'edge'];

if (!supportedBrowsers.includes(browserName)) {
    throw new Error(
        `Invalid browser: ${browserName}. Choose chromium, firefox, webkit, or edge.`
    );
}

module.exports = {
    baseUrl,
    selectedEnvironment,
    browserName
};
