
const { chromium } = require('playwright');
const { baseUrl } = require('../config/environment');

(async () => {
    const browser = await chromium.launch({
        headless: false
    });

    const context = await browser.newContext({
        storageState: 'auth/user.json'
    });

    const page = await context.newPage();

    try {
        await page.goto(`${baseUrl}inventory.html`);

        const currentUrl = page.url();
        const pageContent = await page.locator('body').innerText();

        console.log('Current URL:', currentUrl);
        console.log('Page content:', pageContent);

        const pageTitle = await page.locator('.title').count();

        if (
            currentUrl.includes('inventory.html') &&
            pageTitle > 0 &&
            await page.locator('.title').innerText() === 'Products'
        ) {
            console.log('Saved authentication session is working!');
        } else {
            throw new Error('Saved authentication session is not working!');
        }

    } finally {
        await browser.close();
    }
})();
