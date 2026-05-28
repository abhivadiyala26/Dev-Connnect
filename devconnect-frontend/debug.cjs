const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));

  await page.goto('http://localhost:3000/register');
  
  await page.type('input[type=text]', 'testuser1234');
  await page.type('input[type=email]', 'testuser1234@example.com');
  const pwds = await page.$$('input[type=password]');
  await pwds[0].type('password123');
  await pwds[1].type('password123');
  
  await page.click('button[type=submit]');
  await page.waitForNavigation({ waitUntil: 'networkidle0' });
  
  await new Promise(r => setTimeout(r, 2000));
  await browser.close();
})();
