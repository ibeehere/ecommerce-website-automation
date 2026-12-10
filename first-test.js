
const { chromium } = require('playwright');

(async () => {
  // Launch browser
  const browser = await chromium.launch({
    headless: false
  });

  // Create a new browser page
  const page = await browser.newPage();

  // Open SauceDemo
  await page.goto('https://www.saucedemo.com/');

  // Get website title
  const title = await page.title();

  console.log('Website title:', title);

  // Close browser
  await browser.close();
})();

