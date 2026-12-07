import {test,expect} from '@playwright/test';
test('finished tasks move out of active lists and can be restored',async({page})=>{
 await page.goto('/index.html#lifestyle');
 await page.locator('#pomodoro-task-title').fill('Finish this');
 await page.locator('#pomodoro-task-form button[type=submit]').click();
 await page.getByRole('checkbox',{name:'Finish Finish this'}).check();
 await expect(page.locator('#lifestyle-finished-focus').getByText('Finish this',{exact:true})).toBeVisible();
 await expect(page.locator('#pomodoro-task-list').getByText('Finish this',{exact:true})).toHaveCount(0);
 await page.reload();
 await page.locator('#lifestyle-finished-focus input[type=checkbox]').uncheck();
 await expect(page.locator('#pomodoro-task-list').getByText('Finish this',{exact:true})).toBeVisible();
});
test('breathing opens in a modal and calendar sits beside tasks on desktop',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/index.html#lifestyle');
 const tasks=await page.locator('#lifestyle-tasks').boundingBox(),calendar=await page.locator('#lifestyle-calendar').boundingBox();
 expect(Math.abs(tasks.y-calendar.y)).toBeLessThan(5);expect(calendar.x).toBeGreaterThan(tasks.x);
 await expect(page.locator('.timed-breathing-card')).toBeHidden();
 await page.locator('[data-life-open-breathing]').click();
 await expect(page.locator('.life-breath-dialog[open] .timed-breathing-card')).toBeVisible();
 await page.locator('.life-breath-close').click();await expect(page.locator('.life-breath-dialog')).toBeHidden();
});
