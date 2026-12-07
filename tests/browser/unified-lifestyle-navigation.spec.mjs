import {test,expect} from '@playwright/test';
test('character has daily check-in and persistent banner actions',async({page})=>{
 await page.goto('/index.html#home');
 await expect(page.locator('.life-character-checkin')).toBeVisible();
 await expect(page.locator('.life-banner a[href="#messages"]')).toBeVisible();
 await page.locator('.life-banner [data-ns-updates-toggle]').click();
 await expect(page.locator('#ns-home-updates-dialog')).toBeVisible();
 await page.locator('[data-ns-updates-close]').click();
 await page.locator('.life-more summary').click();
 await expect(page.locator('.life-more a[href="#team"]')).toBeVisible();
 await expect(page.locator('.life-more a[href="https://ko-fi.com/nobodyssimple"]')).toBeVisible();
});
test('lifestyle includes focus tasks and timer without tabs, tasks can be edited and completed',async({page})=>{
 await page.goto('/index.html#lifestyle');
 await expect(page.locator('[data-life-mode]')).toHaveCount(0);
 await expect(page.locator('.life-unified [data-ns-open-checkin]')).toHaveCount(0);
 await expect(page.locator('.life-focus-queue #pomodoro-task-form')).toBeVisible();
 await expect(page.locator('.pomodoro-card')).toBeVisible();
 await page.locator('#pomodoro-task-title').fill('Write a draft');
 await page.locator('#pomodoro-task-form button[type=submit]').click();
 await page.getByRole('button',{name:'Edit Write a draft'}).click();
 await page.locator('.life-focus-task-editor input').fill('Revise draft');
 await page.locator('.life-focus-task-editor button[type=submit]').click();
 await page.getByRole('checkbox',{name:'Finish Revise draft'}).check();
 await page.reload();
 await expect(page.getByRole('checkbox',{name:'Finish Revise draft'})).toBeChecked();
 page.once('dialog',d=>d.accept());
 await page.locator('.pomodoro-task').filter({hasText:'Revise draft'}).getByRole('button',{name:'Delete',exact:true}).click();
 await expect(page.getByRole('checkbox',{name:'Finish Revise draft'})).toHaveCount(0);
});
test('community map follows blog and Field Guide has no self-map tab',async({page})=>{
 await page.goto('/index.html#blog');
 await expect(page.locator('#life-blog + #life-culture-map .ns-culture-atlas')).toBeAttached();
 await page.goto('/index.html#guide');
 await expect(page.locator('.ns-guide6-journal__tabs a[href="#guide/workspace/self"]')).toHaveCount(0);
});
