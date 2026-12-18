import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/www\.gstatic\.com\/firebasejs\//, route => route.abort());
});

test('startup hides the old navigation even while the main script is waiting', async ({ page }) => {
  await page.route(/\/site\.mjs(?:\?|$)/, route => route.abort());
  await page.goto('/index.html#home');
  await expect(page.locator('.app-sidebar')).toBeHidden();
  await expect(page.locator('.app-topbar')).toBeHidden();
  await page.getByRole('link', { name: 'Get help', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Get help' })).toBeVisible();
});

test('Character has a side loadout, Sanctuary below, and a checkable daily intention', async ({ page }) => {
  await page.goto('/index.html#home');
  const avatar = page.locator('[data-life-avatar]');
  const loadout = page.getByRole('region', { name: 'Your loadout' });
  const sanctuary = page.locator('.life-down[href="#grounding"]');
  await expect(sanctuary).toBeVisible();
  expect((await loadout.boundingBox()).x).toBeGreaterThan((await avatar.boundingBox()).x);
  expect((await sanctuary.boundingBox()).y).toBeGreaterThan((await avatar.boundingBox()).y);

  await page.getByText('Choose a focus', { exact: true }).click();
  await page.getByLabel('What will you try?').fill('Ask for time to think');
  await page.getByRole('button', { name: 'Keep on Character page' }).click();
  const intention = page.getByRole('checkbox', { name: 'Complete Ask for time to think' });
  await intention.click();
  await page.reload();
  await expect(intention).toBeChecked();
  await intention.click();
  await expect(intention).not.toBeChecked();
});

test('the quick tray swaps tools and the Vault adds and removes choices', async ({ page }) => {
  await page.goto('/index.html#home');
  const change = page.getByRole('button', { name: 'Change Act tool' });
  await change.click();
  const tray = page.getByRole('region', { name: 'Act quick tools' });
  await expect(tray.getByRole('button', { name: /^Equip / })).toHaveCount(9);
  await tray.getByRole('button', { name: 'Open Vault' }).click();
  const vault = page.getByRole('dialog', { name: 'Act Vault' });
  await vault.getByRole('searchbox').fill('loneliness');
  await expect(vault.getByRole('button', { name: 'Add I feel lonely to tray' })).toBeDisabled();
  await vault.getByRole('button', { name: 'Equip I feel lonely', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Your loadout' }).getByRole('link', { name: /I feel lonely/ })).toBeVisible();
  await change.click();
  await expect(tray.getByRole('button', { name: 'Equip I feel lonely' })).toHaveCount(0);
  await tray.getByRole('button', { name: 'Open Vault' }).click();
  await vault.getByRole('button', { name: 'Remove Small Step from tray' }).click();
  await vault.getByRole('searchbox').fill('loneliness');
  await vault.getByRole('button', { name: 'Add I feel lonely to tray' }).click();
  await vault.getByRole('button', { name: 'Close', exact: true }).click();
  await change.click();
  await expect(tray.getByRole('button', { name: 'Equip I feel lonely' })).toBeVisible();
  await tray.getByRole('button', { name: 'Open Vault' }).click();
  await vault.getByRole('searchbox').fill('loneliness');
  await vault.getByRole('button', { name: 'Remove I feel lonely from tray' }).click();
  await vault.getByRole('button', { name: 'Close', exact: true }).click();
  await page.reload();
  await change.click();
  await expect(tray.getByRole('button', { name: 'Equip I feel lonely' })).toHaveCount(0);
});

test('hover reveals the nine pictures and lets you move into the tray', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Mouse hover is exercised in desktop Chromium');
  await page.goto('/index.html#home');
  await page.locator('[data-slot="steady"] .ns-loadout-launch').hover();
  const tray = page.getByRole('region', { name: 'Steady quick tools' });
  await expect(tray.locator('img')).toHaveCount(9);
  await tray.getByRole('button', { name: /^Equip / }).nth(1).hover();
  await expect(tray).toBeVisible();
  await tray.getByRole('button', { name: /^Equip / }).nth(1).click();
  await expect(tray).toBeHidden();
});
