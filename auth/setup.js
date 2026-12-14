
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
        headless: process.env.CI === 'true'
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

                // Wait until login completes
                await page.waitForURL('**/inventory.html', {
                    timeout: 60000
                });

                await page.locator('.title').waitFor({
                    state: 'visible',
                    timeout: 60000
                });

                // Verify successful login
                const pageTitle = await page.locator('.title').innerText();

                if (pageTitle !== 'Products') {
                    throw new Error(
                        `Login failed for ${user.username}`
                    );
                }

                // Save browser session
                const sessionPath = `auth/${user.username}.json`;

                await context.storageState({
                    path: sessionPath
                });

                console.log(`Session saved: ${sessionPath}`);

                // Verify saved session in a NEW context
                const verificationContext = await browser.newContext({
                    storageState: sessionPath
                });

                const verificationPage =
                    await verificationContext.newPage();

                await verificationPage.goto(
                    `${baseUrl}inventory.html`
                );

                const verificationUrl = verificationPage.url();

                const verificationTitle =
                    await verificationPage.locator('.title').innerText()
                        .catch(() => '');

                console.log(
                    `Verification URL for ${user.username}:`,
                    verificationUrl
                );

                console.log(
                    `Verification title for ${user.username}:`,
                    verificationTitle
                );

                if (
                    !verificationUrl.includes('inventory.html') ||
                    verificationTitle !== 'Products'
                ) {
                    throw new Error(
                        `Saved session verification failed for ${user.username}`
                    );
                }

                console.log(
                    `Saved session verified for ${user.username}`
                );

                await verificationContext.close();

            } finally {
                await context.close();
            }
        }

        console.log('All authentication sessions generated and verified!');

    } finally {
        await browser.close();
    }
})();
