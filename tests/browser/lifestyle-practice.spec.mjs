import {test,expect} from '@playwright/test';
test('daily Field Mission is now in My Profile and absent from Lifestyle',async({page})=>{
 await page.goto('/index.html#lifestyle');await expect(page.locator('#lifestyle-deed')).toHaveCount(0);
 await page.locator('.life-return-left').click();await page.locator('[data-life-domain=class]').click();
 await page.locator('.pm-legacy summary').click();await expect(page.locator('[data-practice-identity]')).toHaveCount(8);
 await page.locator('[data-practice-identity="self-trusting"]').click();await expect(page.locator('[data-practice-done]').first()).toBeVisible();
 await page.locator('[data-practice-done]').first().click();await expect(page.locator('.life-mission-feedback')).toContainText('Recorded for today');
 await page.locator('[data-life-close]').click();await page.reload();await page.locator('[data-life-domain=class]').click();await page.locator('.pm-legacy summary').click();await expect(page.locator('[data-practice-undo]').first()).toBeVisible();
});
