
const { chromium } = require('playwright');
const { baseUrl } = require('../config/environment');

(async () => {
    const browser = await chromium.launch({
        headless: false
    });

    const context = await browser.newContext({
        storageState: 'auth/standard_user.json'
    });

    const page = await context.newPage();

    try {
        await page.goto(`${baseUrl}inventory.html`);

        const currentUrl = page.url();
        const pageContent = await page.locator('body').innerText();

        console.log('Current URL:', currentUrl);
        console.log('Page content:', pageContent);
        console.log('Page title:', await page.title());
console.log('Login error:', await page.locator('[data-test="error"]').textContent().catch(() => 'No login error'));

        const pageTitle = await page.locator('.title').count();

        if (
            currentUrl.includes('inventory.html') &&
            pageTitle > 0 &&
            await page.locator('.title').innerText() === 'Products'
        ) {
            console.log('Saved authentication session is working!');
        } else {
            console.log('SESSION CHECK FAILED');
        }

    } finally {
        await browser.close();
    }
})();
