import {test,expect} from '@playwright/test';

test('Field Guide opens the notebook editor and saved notes instead of dashboard panels',async({page})=>{
 await page.goto('/index.html#guide');
 const root=page.locator('#main .ns-guide6[data-guide="workspace"]');
 await expect(root).toBeVisible();
 await expect(root.locator('.ns-guide6-journal__page')).toHaveCount(2);
 await expect(root.locator('.ns-guide6-journal__tab')).toHaveCount(1);
 await expect(root.locator('[data-nf-editor] textarea')).toBeVisible();
 await expect(root.locator('[data-nf-search]')).toBeVisible();
 await expect(root.locator('[name=folder]')).toBeHidden();
 await expect(root.locator('[data-nf-filter]')).toBeHidden();
 await expect(root.locator('[data-nf-start]')).toBeHidden();
 await expect(root.locator('[data-nf-action=graph]').first()).toBeHidden();
 await expect(root.locator('.ns-guide6-quick-card')).toHaveCount(0);
 await expect(root.getByText('Pick up where you left off',{exact:true})).toHaveCount(0);
 await expect(root.locator('[name=folder] option')).toHaveText(['Unfiled','Braindump','Vent','Refined thoughts']);
});
test('Save, search, reopen, edit, preview Markdown and restore earlier note text',async({page})=>{
 await page.goto('/index.html#guide');
 const editor=page.locator('[data-nf-editor]');
 await editor.locator('[name=title]').fill('Research notes');
 await editor.locator('.nf-editor-options > summary').click();
 await editor.locator('[name=folder]').selectOption('folder-refined');
 await editor.locator('[name=body]').fill('# Initial finding\n- [ ] Check literature');
 await editor.locator('[name=tags]').fill('psychology dissertation');
 await editor.getByRole('button',{name:'Save note',exact:true}).click();
 await expect(page.locator('.nf-card')).toContainText('Research notes');
 await page.locator('[data-nf-search]').fill('tag:psychology AND tag:dissertation');
 await expect(page.locator('.nf-card')).toHaveCount(1);
 await editor.getByRole('button',{name:'Preview',exact:true}).click();
 await expect(page.locator('[data-nf-preview] h2')).toContainText('Initial finding');
 await page.locator('[data-nf-preview] input[type=checkbox]').check();
 await editor.locator('.nf-preview-return').click();
 await expect(editor.locator('[name=body]')).toHaveValue('# Initial finding\n- [x] Check literature');
 await editor.getByRole('button',{name:'Save note',exact:true}).click();
 await editor.getByRole('button',{name:'Note history',exact:true}).click();
 await expect(page.locator('[data-nf-history]')).toContainText('Revision 1');
});
test('Self-Map is the only side tab; older pages remain reachable',async({page})=>{
 await page.goto('/index.html#guide');
 await page.locator('.ns-guide6-journal__tab--self').click();
 await expect(page.locator('.ns-guide6-journal__tab--self')).toHaveAttribute('aria-current','page');
 await expect(page.locator('.sm-slot')).toHaveCount(13);
 await page.locator('[data-sm-select="communication"]').click();
 await expect(page.locator('#sm-detail h2')).toHaveText('Communication');
 await page.locator('[data-sm-form] [name=body]').fill('I communicate best in writing.');
 await page.locator('[data-sm-form] button[type=submit]').click();
 await expect(page.locator('[data-sm-status]')).toContainText('Saved');
 await page.locator('[data-sm-select="class"]').click();
 await expect(page.locator('#sm-detail h2')).toHaveText('My Profile');
 await page.locator('[name=presenting]').fill('A current difficulty');
 await page.locator('[data-sm-form] button[type=submit]').click();
 await page.reload();
 await expect(page.locator('[name=presenting]')).toHaveValue('A current difficulty');
 await page.locator('.sm-other-pages summary').click();
 await page.locator('.sm-other-pages a[href="#guide/workspace/chapters"]').click();
 await expect(page).toHaveURL(/#guide\/workspace\/chapters$/);
 await page.locator('.ns-guide6-back a[href="#guide"]').click();
 await expect(page.locator('[data-nf-editor]')).toBeVisible();
});
test('Startup preference opens the notebook but explicit Home remains reachable',async({page})=>{
 await page.goto('/index.html#guide');
 await page.locator('.nf-library-options > summary').click();
 await page.locator('.nf-library-options .nf-search-help > summary').click();
 await page.locator('[data-nf-start]').check();
 await page.goto('/index.html#home');
 await expect(page).toHaveURL(/#guide$/);
 await page.locator('.nf-library-options > summary').click();
 await page.locator('.nf-library-options .nf-search-help > summary').click();
 await page.locator('[data-nf-start]').uncheck();
 await page.goto('/index.html#home');
 await expect(page.locator('.life-character')).toBeVisible();
});
test('Mobile editor and notes stay within viewport',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/index.html#guide');
 const root=page.locator('.ns-guide6-journal');
 await expect(root.locator('.ns-guide6-journal__page')).toHaveCount(2);
 await expect(root.locator('.ns-guide6-journal__tabs')).toBeVisible();
 await expect(root.locator('.ns-guide6-journal__binding')).toBeHidden();
 await expect(root.locator('[data-nf-editor] textarea')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(5);
});
test('Original journal artwork and separate Learn and Blog pages remain accessible',async({page})=>{
 await page.goto('/index.html#guide');
 for(const name of ['paper-hills','mountain-stamp']){
  const res=await page.request.get('/field-guide-art/'+name+'.svg');
  expect(res.status(),name).toBe(200);
  expect(await res.text()).toContain('<svg');
 }
 await page.goto('/index.html#guide/legacy');
 await expect(page.locator('.ns-guide6-collections')).toBeVisible();
 await page.goto('/index.html#learn');
 await expect(page.locator('.ns-courses-hub')).toBeVisible();
 await page.goto('/index.html#post/c045368d-ce46-416f-8ce7-5245e0e30199');
 await expect(page.locator('.ns-blog-notebook')).toBeVisible();
 await expect(page.getByRole('button',{name:'＋ Clip to Field Guide'})).toBeVisible();
});
