import {test,expect} from '@playwright/test';
test('full-screen scenery, device lighting and direct object inventory persist independently',async({page})=>{
 await page.clock.install({time:new Date(2026,11,7,22,0)});
 await page.goto('/index.html#grounding');await expect(page.getByRole('heading',{name:'Your Sanctuary'})).toBeVisible();
 const backdrop=page.locator('.sanctuary-picture');await expect(backdrop).toHaveAttribute('data-san-light','night');
 const b=await backdrop.boundingBox(),viewport=page.viewportSize();expect(b.width).toBeGreaterThanOrEqual(viewport.width-2);expect(b.height).toBeGreaterThanOrEqual(viewport.height-2);
 await page.locator('[data-san-slot="lantern"]').click();const dialog=page.getByRole('dialog',{name:'Little lantern'});await expect(dialog).toBeVisible();await expect(dialog.getByText('Currently equipped:')).toBeVisible();await dialog.getByRole('button',{name:'Candle Equip'}).click();await expect(dialog.getByRole('button',{name:'Candle Equipped'})).toHaveAttribute('aria-pressed','true');await dialog.getByRole('button',{name:'Close inventory'}).click();await expect(page.locator('[data-san-slot="lantern"]')).toHaveAttribute('data-san-equipped','candle');
 await page.getByLabel('Your surroundings').selectOption('forest');await expect(page.locator('[data-san-slot="lantern"]')).toHaveAttribute('data-san-equipped','forest-lantern');await page.getByLabel('Your surroundings').selectOption('countryside');await expect(page.locator('[data-san-slot="lantern"]')).toHaveAttribute('data-san-equipped','candle');
 await page.reload();await expect(page.locator('[data-san-slot="lantern"]')).toHaveAttribute('data-san-equipped','candle');
 await page.clock.setSystemTime(new Date(2026,11,8,9,0));await page.clock.runFor(15001);await expect(backdrop).toHaveAttribute('data-san-light','day');
 await page.getByRole('button',{name:'Start a quiet minute'}).click();await expect(page.getByRole('button',{name:'End quiet minute'})).toBeVisible();await page.getByRole('button',{name:'End quiet minute'}).click();
});
test('portrait objects can be selected and empty slots can be restored',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/index.html#grounding');await page.getByLabel('Your surroundings').selectOption('sensory');
 const lamp=page.locator('[data-san-slot="lamp"]');await lamp.click();await page.getByRole('button',{name:'Empty space Remove'}).click();await page.getByRole('button',{name:'Close inventory'}).click();await expect(lamp).toHaveAttribute('data-san-equipped','none');await lamp.click();await page.getByRole('button',{name:'Paper floor lamp Equip'}).click();await page.keyboard.press('Escape');await expect(lamp).toHaveAttribute('data-san-equipped','paper-lamp');
});