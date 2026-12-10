
const { chromium } = require('playwright');
const LoginPage = require('../pages/LoginPage');
const { baseUrl } = require('../config/environment');
const users = require('../test-data/users');

const validUsers = [
    users.validUser,
    users.problemUser,
    users.performanceUser
];

(async () => {
    const browser = await chromium.launch({
        headless: false
    });

    try {
        for (const user of validUsers) {
            const context = await browser.newContext();
            const page = await context.newPage();

            try {
                console.log(`Logging in as: ${user.username}`);

                await page.goto(baseUrl);

                const loginPage = new LoginPage(page);

                await loginPage.login(
                    user.username,
                    user.password
                );

                await page.waitForURL('**/inventory.html');

                const pageTitle = await page.locator('.title').innerText();

                if (pageTitle !== 'Products') {
                    throw new Error(
                        `Login failed for ${user.username}`
                    );
                }

                await context.storageState({
                    path: `auth/${user.username}.json`
                });

                console.log(
                    `Authentication saved for ${user.username}`
                );

            } finally {
                await context.close();
            }
        }

        console.log('All authentication sessions generated!');

    } finally {
        await browser.close();
    }
})();
