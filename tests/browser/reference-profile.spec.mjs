import {test,expect} from '@playwright/test';
test('Explorer domain selection updates a single panel and retains direct editing',async({page})=>{
 await page.goto('/index.html#explorer');
 await expect(page.locator('.ref-domain')).toHaveCount(10,{timeout:25000});
 await page.locator('[data-ref-domain="mind"]').click();
 await expect(page.locator('#ref-domain-detail h2')).toHaveText('Mind');
 await expect(page.locator('#ref-domain-detail a[href="#explorer/domain/mind"]')).toHaveCount(1);
 await expect(page.locator('main a[href="#explorer/class"]')).toHaveCount(1);
 await page.locator('main a[href="#explorer/class"]').click();
 await expect(page.locator('.ref-factor')).toHaveCount(5);
 await expect(page.locator('main a[href="#journey/skills"]')).toHaveCount(1);
 await page.locator('.ref-factor').first().locator('summary').click();
 await expect(page.locator('textarea[name="presenting"]')).toBeVisible();
});
