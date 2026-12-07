import {test,expect} from '@playwright/test';
test('Field Missions are temporarily removed from both Lifestyle and My Profile',async({page})=>{
 await page.goto('/index.html#lifestyle');await expect(page.locator('#lifestyle-deed')).toHaveCount(0);
 await page.locator('.life-return-left').click();await page.locator('[data-life-domain=class]').click();
 await expect(page.locator('dialog[open] [data-sm-form]')).toBeVisible();
 await expect(page.locator('.profile-missions,[data-pm-legacy],[data-practice-identity]')).toHaveCount(0);
});
