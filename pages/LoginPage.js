
const ErrorHandler = require('../utils/errorhandler');

class LoginPage {
    constructor(page) {
        this.page = page;
        this.usernameField = page.locator('#user-name');
        this.passwordField = page.locator('#password');
        this.loginButton = page.locator('#login-button');
    }

    async login(username, password) {
        try {
            await this.usernameField.fill(username);
            await this.passwordField.fill(password);
            await this.loginButton.click();

        } catch (error) {
            ErrorHandler.logError(error, 'Login operation failed');
            throw error;
        }
    }
}

module.exports = LoginPage;
