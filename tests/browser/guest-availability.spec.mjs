import { test, expect } from '@playwright/test';

test.use({ locale: 'en-GB' });

const firebaseScripts = /https:\/\/www\.gstatic\.com\/firebasejs\//;

test('blocked cloud scripts leave guest practice and support usable', async ({ page }) => {
  await page.route(firebaseScripts, route => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem('ns-work-v2:test-member:ns-reflection', 'Member reflection');
    localStorage.setItem('ns-reflection', 'Guest reflection');
  });
  await page.goto('/index.html#home', { waitUntil: 'domcontentloaded' });

  const home = page.getByRole('navigation', { name: 'Help for right now' });
  await expect(home).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('ns-reflection'))).toBe('Guest reflection');
  await page.getByText('Choose a focus', { exact: true }).click();
  const practice = 'Ask for time to think';
  await page.getByLabel('What will you try?').fill(practice);
  await page.getByRole('button', { name: 'Keep on Character page' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { name: practice })).toBeVisible();

  await page.locator('.life-support').click();
  const help = page.getByRole('dialog', { name: 'Get help' });
  await expect(help.getByLabel('Country or area')).toBeVisible();
  await help.getByRole('button', { name: 'Close ×' }).click();
  await expect(page.getByRole('heading', { name: practice })).toBeVisible();

  await page.goto('/index.html#account/appearance');
  await expect(page.getByText('Account services are temporarily unavailable.', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Retry account connection' })).toBeVisible();
  await expect(page.locator('#account-preferences-form')).toBeVisible();
});

test('a saved support link works when the main app script cannot load', async ({ page }) => {
  let release;
  const held = new Promise(resolve => { release = resolve; });
  await page.route(/\/site\.mjs(?:\?|$)/, async route => {
    await held;
    await route.abort().catch(() => {});
  });
  try {
    await page.goto('/index.html#support', { waitUntil: 'commit' });
    const dialog = page.getByRole('dialog', { name: 'Get help' });
    await expect(dialog.getByLabel('Country or area')).toBeVisible({ timeout: 8000 });
    await expect(page.getByText('Opening Nobody’s Simple…', { exact: true })).toBeVisible();
    await dialog.getByLabel('Country or area').selectOption('');
    await expect(dialog.getByRole('heading', { name: 'Find a live directory.' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Close ×' }).click();
    await expect(page.getByRole('main').getByRole('link', { name: 'Get help', exact: true })).toBeFocused();
    await expect(dialog).toBeHidden();
  } finally {
    release();
  }
});

test('slow editorial content cannot keep guest tools on the loading screen', async ({ page }) => {
  await page.route(firebaseScripts, route => route.abort());
  let release;
  const held = new Promise(resolve => { release = resolve; });
  await page.route('**/content.json', async route => {
    await held;
    await route.abort().catch(() => {});
  });
  try {
    await page.goto('/index.html#home', { waitUntil: 'commit' });
    await expect(page.getByRole('navigation', { name: 'Help for right now' })).toBeVisible({ timeout: 8000 });
  } finally {
    release();
  }
});

test('community keeps local reading available and loads the atlas on demand', async ({ page }) => {
  await page.route(firebaseScripts, route => route.abort());
  const atlasRequests = [];
  page.on('request', request => {
    if (new URL(request.url()).pathname.endsWith('/ns-cultural-atlas.mjs')) {
      atlasRequests.push(request.url());
    }
  });
  await page.goto('/index.html#home');
  await expect(page.getByRole('navigation', { name: 'Help for right now' })).toBeVisible();
  expect(atlasRequests).toHaveLength(0);

  await page.getByRole('link', { name: 'Community', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Community discussions are temporarily unavailable.' })).toBeVisible();
  await page.getByRole('button', { name: 'Read the blog' }).click();
  await expect(page.locator('#life-blog')).toBeFocused();
  await expect(page.locator('#life-blog article').first()).toBeVisible();
  await expect(page.locator('#life-culture-map h2, #life-culture-map h1').first()).toBeVisible();
  expect(atlasRequests).toHaveLength(1);

  await page.getByRole('link', { name: 'DMs', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Messages are temporarily unavailable.' })).toBeVisible();
  await expect(page.locator('main textarea')).toHaveCount(0);
});

test('support confirms the visitor’s location and uses filters for specialist routes', async ({ page }) => {
  await page.route(firebaseScripts, route => route.abort());
  await page.goto('/index.html#support', { waitUntil: 'commit' });
  const dialog = page.getByRole('dialog', { name: 'Get help' });
  const country = dialog.getByLabel('Country or area');
  await expect(country).toHaveValue('');
  const emergency = dialog.locator('.support-emergency');
  await expect(emergency.locator('a[href^="tel:"]')).toHaveCount(0);
  await country.selectOption('GB');
  await expect(emergency.getByRole('link', { name: 'Call 999', exact: true })).toHaveAttribute('href', 'tel:999');
  const topic = dialog.getByLabel('What kind of support do you need?');
  await topic.selectOption('domestic abuse');
  await expect(dialog.getByRole('heading', { name: 'Talk to someone now.' })).toHaveCount(0);
  await expect(dialog.getByRole('heading', { name: 'National Domestic Abuse Helpline', exact: false })).toBeVisible();
  await country.selectOption('SG');
  await expect(emergency.getByRole('link', { name: 'Ambulance or fire 995', exact: true })).toHaveAttribute('href', 'tel:995');
  await expect(emergency.getByRole('link', { name: 'Police 999', exact: true })).toHaveAttribute('href', 'tel:999');
});
