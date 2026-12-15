import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Home offers problem help and a quiet minute in the first viewport', async ({page}) => {
  await page.goto('/index.html#home');
  const actions = page.getByRole('navigation', {name:'Help for right now'});
  const find = actions.getByRole('link', {name:'Find help with a problem'});
  const pause = actions.getByRole('link', {name:'Take a quiet minute'});
  await expect(find).toBeInViewport({ratio:1});
  await expect(pause).toBeInViewport({ratio:1});
  expect((await new AxeBuilder({page}).include('.life-home-actions').analyze()).violations).toEqual([]);
  await pause.click();
  const start = page.getByRole('button', {name:'Start a quiet minute'});
  await expect(start).toBeInViewport({ratio:1});
  await expect(page.getByRole('button', {name:'End quiet minute'})).toHaveCount(0);
  await start.click();
  await page.getByRole('button', {name:'End quiet minute'}).click();
  await expect(page.getByText('You can return whenever you like.')).toBeVisible();
  await page.getByRole('link', {name:'Return to Character'}).click();
  await find.click();
  await expect(page.getByRole('searchbox', {name:'Search all topics'})).toBeVisible();
});

test('search keeps the same focused input as words and results change', async ({page}) => {
  await page.goto('/index.html#navigate');
  const search = page.getByRole('searchbox', {name:'Search all topics'});
  await search.evaluate(node => { node.dataset.searchIdentity = 'original'; });
  await search.pressSequentially("I can't decide");
  await expect(search).toHaveAttribute('data-search-identity', 'original');
  await expect(search).toBeFocused();
  await expect(page.locator('.ns-needs-search-results .ns-needs-choice').first())
    .toHaveAttribute('href','#workbook-topic/decision-paralysis');
  await search.fill('flowers on mars');
  await expect(page.getByText('No matching topics', {exact:true})).toBeVisible();
  await search.fill('');
  await expect(page.getByRole('heading', {name:'Choose a problem area'})).toBeVisible();
  await expect(search).toBeFocused();
});

test('skip to content retains the active page and moves keyboard focus', async ({page}) => {
  await page.goto('/index.html#navigate');
  await expect(page.getByRole('searchbox')).toBeVisible();
  await page.getByRole('link', {name:'Skip to content'}).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#navigate$/);
  await expect(page.locator('main')).toBeFocused();
});

test('two-way navigation keeps a saved focus and leads to human help on safety topics', async ({page}) => {
  await page.goto('/index.html#home');
  await page.getByText('Choose a focus', {exact:true}).click();
  await page.getByLabel('What will you try?').fill('Ask for a quieter place');
  await page.getByRole('button', {name:'Keep on Character page'}).click();
  await expect(page.getByRole('heading', {name:'Ask for a quieter place'})).toBeVisible();

  await page.getByRole('link', {name:'Find help with a problem'}).click();
  await page.getByRole('searchbox').fill('sexual coercion');
  await page.locator('main a[href="#workbook-topic/sexual-coercion"]').click();
  const support = page.getByRole('complementary', {name:'Safety and practical support'});
  await expect(support).toBeVisible();
  await expect(page.locator('main a[href="#support"]').first()).toHaveText('Find support');
  await support.getByRole('link', {name:'Find support'}).click();
  await expect(page.getByRole('dialog', {name:'Get help'})).toBeVisible();
  await page.getByRole('button', {name:'Close ×'}).click();
  await page.getByRole('link', {name:'Return to Character'}).click();
  await page.reload();
  await expect(page.getByRole('heading', {name:'Ask for a quieter place'})).toBeVisible();
});
