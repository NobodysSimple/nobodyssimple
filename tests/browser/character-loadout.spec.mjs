import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/www\.gstatic\.com\/firebasejs\//, route => route.abort());
  await page.goto('/index.html#home');
});

test('three starter tools open their own activities from Character', async ({ page }) => {
  const loadout = page.getByRole('region', { name: 'Your loadout' });
  for (const name of ['Steady', 'Understand', 'Act']) {
    await expect(loadout.getByRole('button', { name: `Change ${name} tool` })).toBeVisible();
  }
  await expect(loadout.getByRole('link', { name: /Find an anchor/ })).toHaveAttribute('href', '#play/game-anchor-scene');
  await loadout.getByRole('link', { name: /Find an anchor/ }).click();
  await expect(page).toHaveURL(/#play\/game-anchor-scene$/);
  await expect(page.locator('[data-game-active="anchor-scene"] [data-game-action]').first()).toBeVisible();
});

test('a slot catalogue is searchable, saves a choice and launches it directly', async ({ page }) => {
  const loadout = page.getByRole('region', { name: 'Your loadout' });
  const change = loadout.getByRole('button', { name: 'Change Act tool' });
  await change.click();
  await page.getByRole('region', { name: 'Act quick tools' }).getByRole('button', { name: 'Open Vault' }).click();
  const picker = page.getByRole('dialog', { name: 'Act Vault' });
  const search = picker.getByRole('searchbox', { name: 'Search by tool or situation' });
  await expect(search).toBeFocused();
  await expect(picker.getByRole('button', { name: 'Equip Find an anchor', exact: true })).toHaveCount(0);
  await search.fill('loneliness');
  await picker.getByRole('button', { name: 'Equip I feel lonely', exact: true }).click();
  await expect(picker).toBeHidden();
  await expect(change).toBeFocused();
  await page.reload();
  const equipped = loadout.getByRole('link', { name: /I feel lonely/ });
  await expect(equipped).toHaveAttribute('href', '#tool/atlas-loneliness');
  await equipped.click();
  await expect(page).toHaveURL(/#tool\/atlas-loneliness$/);
  await expect(page.locator('[data-atlas-tool-exercise]')).toBeVisible();
});

test('the picker supports keyboard dismissal and passes automated accessibility checks', async ({ page }) => {
  const change = page.getByRole('button', { name: 'Change Act tool' });
  await change.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('region', { name: 'Act quick tools' }).getByRole('button', { name: 'Open Vault' }).focus();
  await page.keyboard.press('Enter');
  const picker = page.getByRole('dialog', { name: 'Act Vault' });
  await expect(picker).toBeVisible();
  const results = await new AxeBuilder({ page }).include('[data-loadout-picker]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(results.violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(picker).toBeHidden();
  await expect(change).toBeFocused();
});

test('a starter set changes all three slots and a quiet-life-area choice opens the first prompt', async ({ page }) => {
  const loadout = page.getByRole('region', { name: 'Your loadout' });
  await loadout.getByText('Starter sets', { exact: true }).click();
  await loadout.getByRole('button', { name: 'Before I reply', exact: true }).click();
  for (const [name, path] of [['Urge Pause', '#urge-pause'], ['Reality Map', '#tool/reality-map'], ['Social Scripts', '#play/social-script-builder']]) {
    await expect(loadout.getByRole('link', { name: new RegExp(name) })).toHaveAttribute('href', path);
  }

  await loadout.getByRole('button', { name: 'Change Steady tool' }).click();
  await page.getByRole('region', { name: 'Steady quick tools' }).getByRole('button', { name: 'Open Vault' }).click();
  const picker = page.getByRole('dialog', { name: 'Steady Vault' });
  await picker.getByLabel('Life area').selectOption('connection');
  await picker.getByRole('button', { name: 'Equip Make room for a feeling', exact: true }).click();
  await loadout.getByRole('link', { name: /Make room for a feeling/ }).click();
  await expect(page.getByLabel('Private notes (optional)')).toBeVisible();
});
