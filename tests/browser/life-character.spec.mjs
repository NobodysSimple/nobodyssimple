import {test,expect} from '@playwright/test';
test('character popups persist via the existing Field Guide, all directions are navigable',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/index.html#home');
 await expect(page.locator('.life-slot')).toHaveCount(13,{timeout:25000});
 await page.getByText('Life domains and self-map',{exact:true}).click();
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
 await page.getByRole('link',{name:'Take a quiet minute',exact:true}).click();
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
 await page.getByText('Life domains and self-map',{exact:true}).click();
 await page.locator('[data-life-domain=identity]').click();await expect(page.locator('dialog[open]')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('customise switches the two slot columns, persists and restores normal mode',async({page})=>{
 await page.goto('/index.html#home');await page.getByText('Life domains and self-map',{exact:true}).click();await expect(page.locator('.life-slot:visible')).toHaveCount(13,{timeout:25000});
 await page.locator('[data-life-customise]').click();await expect(page.locator('.life-slot:visible')).toHaveCount(0);
 await page.locator('[data-life-gear="hat"]').selectOption('sunhat');
 await page.locator('[data-life-gear="scene"]').selectOption('meadow');
 await expect(page.locator('.life-vector-avatar')).toBeVisible();
 await page.locator('[data-life-appearance-save]').click();await expect(page.locator('.life-slot:visible')).toHaveCount(13);
 await page.reload();await expect(page.locator('.life-vector-avatar')).toBeVisible();
 await expect(page.locator('body')).toHaveAttribute('data-life-scene','meadow');
 await page.locator('.life-left').click();await expect(page.locator('.life-return-right')).toBeVisible();await page.locator('.life-return-right').click();
 await page.locator('.life-right').click();await expect(page.locator('.life-return-left')).toBeVisible();await page.locator('.life-return-left').click();
 await page.getByRole('link',{name:'Take a quiet minute',exact:true}).click();await expect(page.locator('.life-return-up')).toBeVisible();await page.locator('.life-return-up').click();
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

test('profile keeps saved writing visible without campaigns',async({page})=>{
 await page.goto('/index.html#home');await page.locator('[data-life-domain=class]').click();
 await expect(page.locator('dialog[open] h2').first()).toHaveText('My Profile');
 await expect(page.locator('[data-profile-missions],.profile-missions,.pm-legacy')).toHaveCount(0);
 await page.locator('dialog [name=presenting]').fill('I feel under pressure.');
 await page.locator('dialog [data-sm-form] button[type=submit]').click();
 await page.locator('[data-life-close]').click();await page.reload();await page.locator('[data-life-domain=class]').click();
 await expect(page.locator('dialog .sm-entry-preview').filter({hasText:'I feel under pressure.'})).toBeVisible();
 await page.locator('[data-life-close]').click();await page.locator('.life-right').click();await expect(page.locator('#lifestyle-deed')).toHaveCount(0);
});
test('forum uses the new gathering illustration',async({page})=>{
 await page.goto('/index.html#blog');const hero=page.locator('#life-forum .board-hero-scene');
 await expect(hero).toBeVisible({timeout:25000});expect(await hero.evaluate(el=>getComputedStyle(el).backgroundImage)).toContain('lantern-gathering.svg');
});

test('profile banner previews and saves cosmetic patterns; settings and navigation are separated',async({page})=>{
 await page.goto('/index.html#home');const banner=page.locator('.life-banner');
 await expect(banner.locator('.life-brand-portrait')).toBeVisible();await expect(banner.locator('[data-life-banner-level]')).toContainText('Power level');
 await page.getByRole('button',{name:'Customise',exact:true}).click();await page.locator('[data-life-gear="banner"]').selectOption('waves');
 await expect(banner).toHaveAttribute('data-life-banner','waves');await page.locator('[data-life-gear="hat"]').selectOption('beanie');await expect(banner.locator('.life-brand-portrait img')).toBeVisible();
 await page.getByRole('button',{name:'Save appearance'}).click();await page.reload();await expect(banner).toHaveAttribute('data-life-banner','waves');await expect(banner.locator('.life-brand-portrait img')).toBeVisible();
 await banner.getByLabel('More places').click();await expect(banner.locator('.life-more nav')).toBeVisible();for(const href of ['#questionnaires','#account/maps','#classic-home'])await expect(banner.locator('.life-more a[href="'+href+'"]')).toHaveCount(0);
 await banner.getByLabel('Settings',{exact:true}).click();await expect(banner.locator('.life-settings nav')).toBeVisible();await expect(banner.locator('.life-more nav')).toBeHidden();
 await page.keyboard.press('Escape');await expect(banner.locator('.life-settings nav')).toBeHidden();
 const check=await page.locator('.life-character-checkin').boundingBox();
 const help=await page.getByRole('link',{name:'Find help with a problem'}).boundingBox();
 expect(help.y).toBeLessThan(check.y);
 await banner.getByRole('link',{name:'Notepad',exact:true}).click();await expect(page.getByRole('heading',{name:'Your Notepad'})).toBeVisible();
});
test('community and private messages have distinct compact headers',async({page})=>{
 await page.goto('/index.html#blog');await expect(page.locator('.board-discussion-page .board-campfire-hero h1')).toHaveText('The community');
 await page.locator('.life-top-tabs a[href="#messages"]').click();await expect(page.locator('.board-messages-page .board-campfire-hero h1')).toHaveText('Private messages');
 const bg=await page.locator('.board-messages-page .board-hero-scene').evaluate(el=>getComputedStyle(el).backgroundImage);expect(bg).toContain('quiet-letters.svg');
});
