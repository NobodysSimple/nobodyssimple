import {test,expect} from '@playwright/test';
test('reference Sanctuary uses loaded artwork and working navigation',async({page})=>{
 await page.goto('/index.html#home');
 await expect(page.getByRole('heading',{name:'Sanctuary'})).toBeVisible({timeout:25000});
 await expect(page.locator('.san-village-image')).toBeVisible();
 await expect.poll(()=>page.locator('.san-village-image').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
 await expect(page.locator('.san-hotspot')).toHaveCount(5);
 await expect(page.getByRole('link',{name:'Find my next step'})).toBeVisible();
 await expect(page.locator('.san-quick[data-ns-open-checkin]')).toBeVisible();
 await page.locator('.san-hotspot-scholar').click();
 await expect(page.getByRole('heading',{name:'Scholar'})).toBeVisible();
 await page.goto('/index.html#home');
 await page.locator('.san-quick[href="#learn"]').click();
 await expect(page.locator('.ns-courses-hub')).toBeVisible();
});
