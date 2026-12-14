
class ProductsPage {

    constructor(page) {
        this.page = page;

        this.pageTitle = page.locator('.title');
        this.inventoryItems = page.locator('.inventory_item');
        this.cartButton = page.locator('.shopping_cart_link');
        this.addToCartButton = page.locator('#add-to-cart-sauce-labs-backpack');
    }

    async getPageTitle() {
        await this.pageTitle.waitFor({
            state: 'visible',
            timeout: 15000
        });

        return await this.pageTitle.innerText();
    }

    async getProductCount() {
        return await this.inventoryItems.count();
    }

    async addBackpackToCart() {
        await this.addToCartButton.click();
    }

    async getCartCount() {
        const badge = this.page.locator('.shopping_cart_badge');

        if (await badge.count() === 0) {
            return '0';
        }

        return await badge.innerText();
    }
}

module.exports = ProductsPage;
