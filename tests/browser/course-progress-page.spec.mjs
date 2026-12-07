import {test,expect} from '@playwright/test';
test('published course has one continuation action and clear expandable units',async({page})=>{
 await page.goto('/index.html#learn/course/narcissism');
 await expect(page.locator('.ns-course-overview')).toBeVisible({timeout:25000});
 await expect(page.locator('.ns-course-overview progress')).toHaveCount(1);
 await expect(page.locator('.ns-learn-detail-start')).toHaveCount(1);
 await expect(page.getByText('How you’ll learn',{exact:true})).toHaveCount(0);
 const current=page.locator('.ns-progress-unit[data-unit-state=current]');
 await expect(current).toHaveAttribute('open','');
 const unit=page.locator('.ns-progress-unit').nth(1);
 await expect(unit.locator('.ns-unit-show')).toBeVisible();
 await unit.locator('summary').click();
 await expect(unit.locator('.ns-unit-hide')).toBeVisible();
 await expect(unit.locator('.ns-progress-lesson').first()).toBeVisible();
 await unit.locator('summary').click();
 await expect(unit.locator('.ns-progress-lesson').first()).toBeHidden();
 const title=await current.locator('.ns-progress-lesson[aria-current=step] .ns-lesson-label strong').textContent();
 await page.locator('#ns-atlas-search').fill(title);
 await expect(page.locator('.ns-progress-lesson[aria-current=step]')).toBeVisible();
 await page.locator('#ns-atlas-search').fill('');
 await page.locator('.ns-learn-detail-start').click();
 await expect(page).toHaveURL(/#learn\/lesson\/narcissism\//);
});
test('course progress page fits a phone',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/index.html#learn/course/narcissism');
 await expect(page.locator('.ns-course-overview')).toBeVisible({timeout:25000});expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(3);
});
