import {test,expect} from '@playwright/test';
test('Sanctuary switches places and remembers independent choices after reload',async({page})=>{
 await page.goto('/index.html#grounding');await expect(page.getByRole('heading',{name:'Your Sanctuary'})).toBeVisible();
 await page.getByRole('radio',{name:'Cosy sensory room'}).check();await expect(page.locator('.sanctuary-scene-label')).toHaveText('Cosy sensory room');
 await expect(page.locator('[data-san-layer="fairylights"]')).toHaveCount(1);await page.getByRole('checkbox',{name:'Fairy lights'}).uncheck();await expect(page.locator('[data-san-layer="fairylights"]')).toHaveCount(0);
 await page.getByLabel('Lighting').selectOption('night');await expect(page.locator('.sanctuary-picture')).toHaveAttribute('data-san-light','night');
 await page.getByRole('radio',{name:'Quiet beach'}).check();await expect(page.locator('.sanctuary-picture')).toHaveAttribute('data-san-light','day');
 await page.getByRole('radio',{name:'Cosy sensory room'}).check();await expect(page.getByRole('checkbox',{name:'Fairy lights'})).not.toBeChecked();
 await page.reload();await expect(page.getByRole('radio',{name:'Cosy sensory room'})).toBeChecked();await expect(page.locator('.sanctuary-picture')).toHaveAttribute('data-san-light','night');
 await page.getByRole('button',{name:'Start a quiet minute'}).click();await expect(page.getByRole('button',{name:'End quiet minute'})).toBeVisible();await page.getByRole('button',{name:'End quiet minute'}).click();
 await page.getByRole('button',{name:'Reset this scene'}).click();await expect(page.getByRole('checkbox',{name:'Fairy lights'})).toBeChecked();
});