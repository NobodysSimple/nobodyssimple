import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const firebaseScripts = /https:\/\/www\.gstatic\.com\/firebasejs\//;

test('Community ends with the three existing questionnaires', async ({ page }) => {
  await page.route(firebaseScripts, route => route.abort());
  await page.goto('/index.html#blog');
  const section = page.getByRole('region', { name: 'Questionnaires', exact: true });
  await expect(section.getByRole('link', { name: /Nobody’s Simple Personality Test/ })).toHaveAttribute('href', '#personality');
  await expect(section.getByRole('link', { name: /Big Five/ })).toHaveAttribute('href', '#big-five');
  await expect(section.getByRole('link', { name: /Map my systems/ })).toHaveAttribute('href', '#systems');
  expect(await section.evaluate(node => node.parentElement.lastElementChild === node)).toBe(true);
  await section.getByRole('link', { name: /Big Five/ }).click();
  await expect(page).toHaveURL(/#big-five$/);
  await expect(page.getByRole('heading', { name: /Big Five/ }).first()).toBeVisible();
});

test('Read blogs in Developer updates opens a dedicated library with working life domains', async ({ page }) => {
  await page.route(firebaseScripts, route => route.abort());
  await page.route('**/content.json', route => route.fulfill({ json: { posts: [
    { id: 'talk', status: 'published', type: 'blog', title: 'Talking after a disagreement', topics: ['Relationships', 'Communication'] },
    { id: 'rest', status: 'published', type: 'blog', title: 'A short note about rest', topics: ['Emotions'] },
    { id: 'hello', status: 'published', type: 'blog', title: 'Hello', topics: [] },
    { id: 'draft', status: 'draft', type: 'blog', title: 'Private draft', topics: ['Relationships'] }
  ] } }));
  await page.goto('/index.html#home');
  await page.getByRole('button', { name: 'Developer updates' }).click();
  await page.getByRole('dialog', { name: 'Developer updates' }).getByRole('link', { name: 'Read blogs' }).click();
  await expect(page).toHaveURL(/#blogs$/);
  await expect(page.getByRole('heading', { name: 'Blog library' })).toBeVisible();
  const domain = page.getByLabel('Life domain', { exact: true });
  await expect(domain).toHaveValue('');
  await expect(page.getByRole('link', { name: /Talking after a disagreement/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /A short note about rest/ })).toBeVisible();
  await domain.selectOption('relationships');
  await expect(page).toHaveURL(/#blogs\/relationships$/);
  await expect(page.getByRole('link', { name: /A short note about rest/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Private draft/ })).toHaveCount(0);
  await page.reload();
  await expect(domain).toHaveValue('relationships');
  await domain.selectOption('');
  await expect(page.getByRole('link', { name: /Hello/ })).toBeVisible();
  for (const theme of ['light', 'dark']) {
    await page.evaluate(value => { document.documentElement.dataset.theme = value; }, theme);
    const result = await new AxeBuilder({ page }).include('.life-blog-library').withRules(['color-contrast']).analyze();
    expect(result.violations).toEqual([]);
  }
});

test('the real introductory blog is listed under Motivation', async ({ page }) => {
  await page.route(firebaseScripts, route => route.abort());
  await page.goto('/index.html#blogs/motivation');
  await expect(page.getByLabel('Life domain', { exact: true })).toHaveValue('motivation');
  await expect(page.getByRole('link', { name: /Hello!/ })).toBeVisible();
});

test('the Community search and welcome text sit on readable surfaces', async ({ page }) => {
  await page.route('**/account-cloud.mjs', route => route.fulfill({ contentType: 'text/javascript', body: `
    export const auth = {currentUser:null}, db = {};
    export const authApi = {onAuthStateChanged(_auth, callback) {queueMicrotask(() => callback(null)); return () => {};}};
    const args = (...values) => values;
    export const firestore = {collection: args, query: args, where: args, orderBy: args, limit: args,
      getDocs: async () => ({docs: []}), onSnapshot: () => () => {}};
  ` }));
  await page.goto('/index.html#blog');
  await expect(page.getByRole('heading', { name: /Conversations by the fire/ })).toBeVisible();
  await expect(page.getByRole('searchbox', { name: 'Search loaded discussions' })).toBeVisible();
  for (const mode of ['light', 'dark']) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; }, mode);
    const controls = page.locator('.board-feed-controls');
    await expect(controls).toBeVisible();
    expect(await controls.evaluate(node => getComputedStyle(node).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');
    const result = await new AxeBuilder({ page }).include('.board-feed-heading').include('.board-feed-controls').include('#life-questionnaires')
      .withRules(['color-contrast']).analyze();
    expect(result.violations).toEqual([]);
  }
});
