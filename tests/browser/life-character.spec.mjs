import {test,expect} from '@playwright/test';
test('character popups persist via the existing Field Guide, all directions are navigable',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/index.html#home');
 await expect(page.locator('.life-slot')).toHaveCount(13,{timeout:25000});
 await page.locator('[data-life-domain="communication"]').click();
 await expect(page.locator('dialog[open] h2')).toHaveText('Communication');
 await page.locator('dialog [name=body]').fill('Writing helps me communicate.');
 await page.locator('dialog [data-sm-form] button[type=submit]').click();
 await expect(page.locator('dialog [data-sm-status]')).toContainText('Saved');
 await page.locator('[data-life-close]').click();
 await page.locator('[data-life-domain=class]').click();
 await expect(page.locator('dialog [name=protective]')).toHaveCount(1);
 await page.locator('[data-life-close]').click();
 await page.locator('.life-left').click();
 await expect(page.locator('[data-nf-editor]')).toBeVisible();
 await page.locator('.life-top-tabs a[href="#home"]').click();
 await page.locator('.life-right').click();
 await expect(page.getByRole('heading',{name:'Lifestyle',exact:true})).toBeVisible();
 await page.locator('.life-top-tabs a[href="#home"]').click();
 await page.locator('.life-down').click();
 await expect(page.getByRole('heading',{name:'Your Sanctuary'})).toBeVisible();
 await page.locator('.life-top-tabs a[href="#triumphs"]').click();
 await page.locator('[data-life-triumph] [name=body]').fill('I took time to rest.');
 await page.locator('[data-life-triumph] button[type=submit]').click();
 await expect(page.locator('[data-life-records]')).toContainText('I took time to rest.');
});
test('character layout is accessible at phone width',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/index.html#home');
 await expect(page.locator('.life-slot')).toHaveCount(13,{timeout:25000});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(5);
 await page.locator('[data-life-domain=identity]').click();await expect(page.locator('dialog[open]')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('customise switches the two slot columns, persists and restores normal mode',async({page})=>{
 await page.goto('/index.html#home');await expect(page.locator('.life-slot:visible')).toHaveCount(13,{timeout:25000});
 await page.locator('[data-life-customise]').click();await expect(page.locator('.life-slot:visible')).toHaveCount(0);
 await page.locator('[data-life-gear="hat"]').selectOption('sunhat');
 await page.locator('[data-life-gear="scene"]').selectOption('meadow');
 await expect(page.locator('.life-vector-avatar')).toBeVisible();
 await page.locator('[data-life-appearance-save]').click();await expect(page.locator('.life-slot:visible')).toHaveCount(13);
 await page.reload();await expect(page.locator('.life-vector-avatar')).toBeVisible();
 await expect(page.locator('body')).toHaveAttribute('data-life-scene','meadow');
 await page.locator('.life-left').click();await expect(page.locator('.life-return-right')).toBeVisible();await page.locator('.life-return-right').click();
 await page.locator('.life-right').click();await expect(page.locator('.life-return-left')).toBeVisible();await page.locator('.life-return-left').click();
 await page.locator('.life-down').click();await expect(page.locator('.life-return-up')).toBeVisible();await page.locator('.life-return-up').click();
 await page.locator('.life-top-tabs a[href="#blog"]').click();await expect(page.locator('#life-forum .board-campfire')).toBeVisible();await expect(page.locator('#life-blog .learn-section-panel')).toBeVisible();
 await expect(page.locator('body > [data-life-return] .life-return-right')).toBeVisible();await page.locator('.life-return-right').click();
 await page.locator('.life-top-tabs a[href="#learn"]').click();await expect(page.locator('body > [data-life-return] .life-return-right')).toBeVisible();await page.locator('.life-return-right').click();
 await page.locator('.life-top-tabs a[href="#triumphs"]').click();await expect(page.locator('body > [data-life-return] .life-return-right')).toBeVisible();await page.locator('.life-return-right').click();
});

test('shared backdrop and directional controls survive direct navigation and scrolling',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:1440,height:900});
 for(const [route,dir] of [['guide','right'],['lifestyle','left'],['grounding','up'],['learn','right'],['triumphs','right'],['blog','right'],['discussion','right']]){
  await page.goto('/index.html#'+route);
  const arrow=page.locator('body > [data-life-return] .life-return-'+dir);
  await expect(arrow).toBeVisible({timeout:25000});await expect(arrow).toBeInViewport();
  expect(await page.locator('#main').evaluate(el=>getComputedStyle(el).backgroundImage)).toBe('none');
  expect(await page.locator('.app-main-column').evaluate(el=>getComputedStyle(el).backgroundImage)).toContain('watercolor-countryside.svg');
  await arrow.click();await expect(page.locator('.life-character')).toBeVisible();
 }
});

test('profile has persistent visible writing and selectable campaign branches',async({page})=>{
 await page.goto('/index.html#home');await page.locator('[data-life-domain=class]').click();
 await expect(page.locator('dialog[open] h2').first()).toHaveText('My Profile');
 await page.locator('dialog [name=presenting]').fill('I feel under pressure.');
 await page.locator('dialog [data-sm-form] button[type=submit]').click();
 await expect(page.locator('dialog .sm-entry-preview').filter({hasText:'I feel under pressure.'})).toBeVisible();
 await page.locator('[data-pm-campaign=anxiety]').click();await page.locator('[data-pm-branch=judgement]').click();
 await page.locator('[data-pm-factor]').selectOption('presenting');await page.locator('[data-pm-start] button').click();
 await page.locator('[data-pm-complete] textarea').fill('I noticed a pause.');await page.locator('[data-pm-complete] button').click();
 await page.locator('[data-life-close]').click();await page.reload();await page.locator('[data-life-domain=class]').click();
 await expect(page.locator('dialog .sm-entry-preview').filter({hasText:'I feel under pressure.'})).toBeVisible();
 await expect(page.locator('.pm-steps .pm-done')).toHaveCount(1);
 await page.locator('[data-life-close]').click();await page.locator('.life-right').click();await expect(page.locator('#lifestyle-deed')).toHaveCount(0);
});
