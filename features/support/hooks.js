
const fs = require('node:fs');
const path = require('node:path');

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


// BEFORE HOOK
Before(async function ({ pickle }) {

    // Get scenario tags
    const tags = pickle.tags.map(tag => tag.name);

    // Check authentication tags
    const userTag = tags.find(tag => tag.startsWith('@auth_'));

    const authenticated =
        tags.includes('@authenticated') || Boolean(userTag);

    // Determine authenticated username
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
        headless: process.env.CI === 'true'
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

    // Resolve absolute authentication file path
    const sessionPath = path.resolve(
        __dirname,
        '../../auth',
        `${authenticatedUsername}.json`
    );

    console.log('AUTHENTICATED:', authenticated);
    console.log('SESSION FILE:', authenticated ? sessionPath : 'Not required');

    // Create browser context
    this.context = await this.browser.newContext(
        authenticated
            ? {
                storageState: sessionPath
            }
            : {}
    );

    // Start Playwright tracing
    await this.context.tracing.start({
        screenshots: true,
        snapshots: true,
        sources: true
    });

    // Create page
    this.page = await this.context.newPage();

    // Initialize Page Objects
    this.loginPage = new LoginPage(this.page);
    this.productsPage = new ProductsPage(this.page);

    // Navigate to required page
    if (authenticated) {

        await this.page.goto(`${baseUrl}inventory.html`);

        console.log('\n========== AUTHENTICATION DEBUG ==========');

        console.log('AUTH USER:', authenticatedUsername);
        console.log('AUTH URL:', this.page.url());

        const cookies = await this.context.cookies();

        console.log(
            'LOADED SESSION COOKIES:',
            cookies.map(cookie => ({
                name: cookie.name,
                value: cookie.value,
                domain: cookie.domain
            }))
        );

        console.log(
            'AUTH PAGE CONTENT:',
            await this.page.locator('body').innerText()
        );

        console.log('===========================================\n');

    } else {

        await this.page.goto(baseUrl);

    }
});


// AFTER HOOK
After(async function (scenario) {

    try {

        if (
            scenario.result.status === 'FAILED' &&
            this.page
        ) {

            // Capture screenshot
            const screenshot = await this.page.screenshot({
                fullPage: true
            });

            this.attach(screenshot, 'image/png');

            // Save Playwright trace
            const tracePath = path.resolve(
                __dirname,
                '../../reports',
                `trace-${Date.now()}.zip`
            );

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
