
const { Given, When, Then } = require('@cucumber/cucumber');

const users = require('../../test-data/users');
const Assertions = require('../../utils/assertions');

Given('the user is on the login page', function () {
    console.log('User is on the login page');
});

When(
    'the user logs in with username {string} and password {string}',
    async function (username, password) {
        await this.loginPage.login(username, password);
    }
);

When('the user logs in as a valid user', async function () {
    await this.loginPage.login(
        users.validUser.username,
        users.validUser.password
    );
});

When('the user logs in as an invalid user', async function () {
    await this.loginPage.login(
        users.invalidUser.username,
        users.invalidUser.password
    );
});

When('the user logs in with an incorrect password', async function () {
    await this.loginPage.login(
        users.wrongPasswordUser.username,
        users.wrongPasswordUser.password
    );
});

Then('the login result should be {string}', async function (result) {
    if (result === 'success') {
        const pageTitle = await this.productsPage.getPageTitle();

        Assertions.verifyEqual(
            pageTitle,
            'Products',
            'Login should succeed and display Products page'
        );

    } else if (result === 'failure') {
        const errorMessage = await this.page
            .locator('[data-test="error"]')
            .innerText();

        Assertions.verifyContains(
            errorMessage,
            'Username and password do not match',
            'Expected login error message was not displayed'
        );
    }
});

When('the user adds the backpack to the cart', async function () {
    await this.productsPage.addBackpackToCart();
});

Then('the cart should contain {string} item', async function (expectedCount) {
    const actualCount = await this.productsPage.getCartCount();

    Assertions.verifyEqual(actualCount, expectedCount);
});

Then('the cart should be empty', async function () {
    const actualCount = await this.productsPage.getCartCount();

    Assertions.verifyEqual(
        actualCount,
        '0',
        'Cart should be empty at the start of a new scenario'
    );
});

Given('the user is already authenticated', async function () {
    const currentUrl = this.page.url();

    const pageContent = await this.page.locator('body').innerText();

    if (
        !currentUrl.includes('inventory.html') ||
        !pageContent.includes('Products')
    ) {
        throw new Error(
            `Authentication failed.
Current URL: ${currentUrl}
Page content: ${pageContent}`
        );
    }
});

Then('the products page should be displayed', async function () {
    const pageTitle = await this.productsPage.getPageTitle();

    Assertions.verifyEqual(
        pageTitle,
        'Products',
        'Products page should be displayed for authenticated user'
    );
});
