import { test, expect } from '@playwright/test';
import { heartStructures, circulationSteps } from '../../src/data/heart.js';
import { findHeartTarget } from '../helpers/realHeart.js';

async function openHeart(page, suffix = '') {
  await page.goto(`/cardiovascular${suffix}`);
  await expect(page.getByRole('button', { name: 'Reset heart view' })).toBeEnabled();
  const canvas = page.locator('.heart-canvas canvas');
  await expect(canvas).toBeVisible();
  return canvas;
}

test('heart renders real selectable geometry and camera, cutaway and lung controls work', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  const canvas = await openHeart(page);
  const front = await canvas.screenshot({ path: testInfo.outputPath('heart-front.png') });
  expect(front.length).toBeGreaterThan(15_000);
  await expect(page.getByRole('button', { name: 'Anatomical colours', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Educational colours', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Educational colours', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect((await canvas.screenshot({ path: testInfo.outputPath('heart-educational.png') })).equals(front)).toBe(false);
  await page.getByRole('button', { name: 'Anatomical colours', exact: true }).click();
  const box = await canvas.boundingBox();
  for (const id of ['right-ventricle', 'aorta']) {
    const target = await findHeartTarget(id, box.width, box.height);
    await page.mouse.click(box.x + target.x, box.y + target.y);
    await expect(page).toHaveURL(new RegExp(`structure=${id}`));
    await expect(page.getByRole('heading', { name: heartStructures.find((item) => item.id === id).name, exact: true })).toBeVisible();
  }
  await page.mouse.move(0, 0);
  const selected = await canvas.screenshot();
  await page.getByRole('button', { name: 'Focus structure', exact: true }).click();
  expect((await canvas.screenshot()).equals(selected)).toBe(false);
  await page.getByRole('button', { name: 'Reset heart view' }).click();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByText('POSTERIOR VIEW', { exact: true })).toBeVisible();
  expect((await canvas.screenshot({ path: testInfo.outputPath('heart-back.png') })).equals(selected)).toBe(false);
  await page.getByRole('group', { name: 'Rotatable 3D heart' }).focus();
  await page.keyboard.press('Home');
  await expect(page.getByText('ANTERIOR VIEW', { exact: true })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText('ROTATED VIEW', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Reset heart view' }).click();
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  expect((await canvas.screenshot()).equals(selected)).toBe(false);
  await page.getByRole('button', { name: 'Reset heart view' }).click();
  await page.getByRole('button', { name: 'Cutaway off', exact: true }).click();
  await expect(page.getByLabel('Cutaway depth')).toBeVisible();
  const cutaway = await canvas.screenshot({ path: testInfo.outputPath('heart-cutaway.png') });
  expect(cutaway.equals(selected)).toBe(false);
  await page.getByLabel('Cutaway depth').fill('70');
  expect((await canvas.screenshot()).equals(cutaway)).toBe(false);
  await page.getByRole('button', { name: 'Cutaway on', exact: true }).click();
  await page.getByRole('button', { name: 'Lung context off', exact: true }).click();
  expect((await canvas.screenshot({ path: testInfo.outputPath('heart-lungs.png') })).equals(selected)).toBe(false);
  await page.getByRole('button', { name: 'Lung context on', exact: true }).click();
  await page.screenshot({ path: testInfo.outputPath('heart-desktop.png'), fullPage: true });
  expect(errors).toEqual([]);
});

test('heart is discoverable, all structures are readable, and circulation links both circuits', async ({ page }) => {
  await page.goto('/explorer');
  await page.getByRole('link', { name: /Cardiovascular system/ }).click();
  await expect(page).toHaveURL(/\/cardiovascular$/);
  const sidebar = page.getByRole('complementary', { name: 'Heart structure selection' });
  for (const structure of heartStructures) {
    await sidebar.getByRole('button', { name: new RegExp(`^${structure.name}\\s`) }).click();
    await expect(page.getByRole('heading', { name: structure.name, exact: true })).toBeVisible();
    await expect(page.getByText(structure.nursing, { exact: true })).toBeVisible();
  }
  await page.getByRole('searchbox', { name: 'Search heart structures' }).fill('aort');
  await expect(sidebar.getByRole('button')).toHaveCount(2);
  await page.getByLabel('Structure group').selectOption('Valves');
  await expect(sidebar.getByRole('button')).toHaveCount(1);
  await sidebar.getByRole('button').click();
  await expect(page.getByRole('button', { name: 'Cutaway on', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Cutaway on', exact: true }).click();
  await expect(page).toHaveURL(/structure=aortic-valve/);
  await expect(page.getByRole('button', { name: 'Cutaway off', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Aortic valve', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cutaway on', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Start the journey' }).click();
  for (let index = 0; index < circulationSteps.length; index++) {
    const step = circulationSteps[index];
    await expect(page.locator('.heart-flow-description')).toContainText(step.text);
    await expect(page).toHaveURL(new RegExp(`structure=${step.id}`));
    if (index < circulationSteps.length - 1) await page.getByRole('button', { name: 'Next stop' }).click();
  }
  await page.getByRole('button', { name: 'Next stop' }).click();
  await expect(page).toHaveURL(/structure=vena-cava/);
  await page.goto('/explorer/cardiovascular?structure=left-atrium');
  await expect(page.getByRole('heading', { name: 'Left atrium', exact: true })).toBeVisible();
});

test('mobile heart supports native touch picking and fits the viewport', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const canvas = await openHeart(page);
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  const target = await findHeartTarget('right-ventricle', box.width, box.height);
  await page.touchscreen.tap(box.x + target.x, box.y + target.y);
  await expect(page).toHaveURL(/structure=right-ventricle/);
  await expect(page.getByRole('heading', { name: 'Right ventricle', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('heart-mobile.png'), fullPage: true });
  await context.close();
});

test('failed heart downloads and context loss preserve accessible study content', async ({ page }) => {
  await page.route('**/models/heart/heart.glb', (route) => route.abort());
  await page.goto('/cardiovascular');
  await expect(page.getByText('3D heart unavailable', { exact: true })).toBeVisible();
  await page.getByRole('complementary', { name: 'Heart structure selection' }).getByRole('button', { name: /^Aorta\s/ }).click();
  await expect(page.getByRole('heading', { name: 'Aorta', exact: true })).toBeVisible();
  await page.unroute('**/models/heart/heart.glb');
  const canvas = await openHeart(page);
  await canvas.evaluate((element) => element.dispatchEvent(new Event('webglcontextlost', { cancelable: true })));
  await expect(page.getByText('3D heart unavailable', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Start the journey' }).click();
  await expect(page.getByRole('heading', { name: 'Venae cavae', exact: true })).toBeVisible();
});
