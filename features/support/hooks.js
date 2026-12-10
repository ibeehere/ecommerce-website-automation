
const fs = require('node:fs');

const {
    Before,
    After,
    setDefaultTimeout
} = require('@cucumber/cucumber');

const {
    chromium,
    firefox,
    webkit
} = require('playwright');

const {
    baseUrl,
    browserName
} = require('../../config/environment');

const LoginPage = require('../../pages/LoginPage');
const ProductsPage = require('../../pages/ProductsPage');
const users = require('../../test-data/users');

setDefaultTimeout(30000);


// Before hook: runs before every scenario
Before(async function ({ pickle }) {

    // Read scenario tags
    const tags = pickle.tags.map(tag => tag.name);

    // Identify authentication tag
    const userTag = tags.find(tag => tag.startsWith('@auth_'));

    const authenticated =
        tags.includes('@authenticated') || Boolean(userTag);

    // Select username from tag
    const authenticatedUsername = userTag
        ? userTag.replace('@auth_', '')
        : users.validUser.username;

    // Supported browsers
    const browserTypes = {
        chromium,
        firefox,
        webkit
    };

    let browserType;

   const launchOptions = {
    headless: process.env.CI === 'true' ? true : false
};

    // Microsoft Edge support
    if (browserName === 'edge') {
        browserType = chromium;
        launchOptions.channel = 'msedge';
    } else {
        browserType = browserTypes[browserName];
    }

    if (!browserType) {
        throw new Error(`Unsupported browser: ${browserName}`);
    }

    // Launch browser
    this.browser = await browserType.launch(launchOptions);

    // Create browser context with appropriate session
    this.context = await this.browser.newContext(
        authenticated
            ? {
                storageState: `auth/${authenticatedUsername}.json`
            }
            : {}
    );

    // Start tracing
    await this.context.tracing.start({
        screenshots: true,
        snapshots: true,
        sources: true
    });

    // Create browser page
    this.page = await this.context.newPage();

    // Initialize Page Objects
    this.loginPage = new LoginPage(this.page);
    this.productsPage = new ProductsPage(this.page);

    // Navigate based on authentication
    if (authenticated) {
        await this.page.goto(`${baseUrl}inventory.html`);
    } else {
        await this.page.goto(baseUrl);
    }
});


// After hook: runs after every scenario
After(async function (scenario) {

    try {

        if (scenario.result.status === 'FAILED' && this.page) {

            // Capture screenshot
            const screenshot = await this.page.screenshot({
                fullPage: true
            });

            this.attach(screenshot, 'image/png');

            // Save Playwright trace
            const tracePath = `reports/trace-${Date.now()}.zip`;

            await this.context.tracing.stop({
                path: tracePath
            });

            this.attach(
                fs.readFileSync(tracePath),
                'application/zip'
            );

        } else if (this.context) {

            await this.context.tracing.stop();

        }

    } finally {

        // Close browser context
        if (this.context) {
            await this.context.close();
            this.context = null;
        }

        // Close browser
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }

        this.page = null;
    }
});
