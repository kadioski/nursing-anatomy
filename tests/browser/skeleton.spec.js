import { test, expect, chromium } from '@playwright/test';
import { bones } from '../../src/data/bones.js';
import { findBoneTarget } from '../helpers/realSkeleton.js';

async function openSkeleton(page, bone = 'cranium') {
  await page.goto(`/skeletal?bone=${bone}`);
  await expect(page.getByRole('button', { name: 'Reset skeleton view' })).toBeEnabled();
  await expect(page.getByText('Preparing your 3D skeleton…')).toHaveCount(0);
  const canvas = page.locator('.skeleton-canvas canvas');
  await expect(canvas).toBeVisible();
  return canvas;
}

test('renders actual 3D geometry, picks bones, and supports camera controls', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const canvas = await openSkeleton(page);
  const initial = await canvas.screenshot({ path: testInfo.outputPath('skeleton-front.png') });
  expect(initial.length).toBeGreaterThan(15_000);

  // Raycast the actual sternum mesh, rather than selecting through HTML.
  const box = await canvas.boundingBox();
  const target = await findBoneTarget('Body of sternum', box.width, box.height);
  await page.mouse.click(box.x + target.x, box.y + target.y);
  await expect(page.getByRole('heading', { name: 'Sternum', exact: true })).toBeVisible();
  await expect(page).toHaveURL(/bone=sternum/);
  await expect(page.getByText(bones.find((bone) => bone.id === 'sternum').nursing, { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByText('POSTERIOR VIEW', { exact: true })).toBeVisible();
  expect((await canvas.screenshot({ path: testInfo.outputPath('skeleton-back.png') })).equals(initial)).toBe(false);
  await page.getByRole('button', { name: 'Side', exact: true }).click();
  await expect(page.getByText('ROTATED VIEW', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Reset skeleton view' }).click();
  const beforeZoom = await canvas.screenshot();
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  expect((await canvas.screenshot()).equals(beforeZoom)).toBe(false);
  await page.getByRole('button', { name: 'Zoom out', exact: true }).click();
  await page.getByRole('button', { name: 'Reset skeleton view' }).click();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, -250);
  await expect.poll(async () => (await canvas.screenshot()).equals(beforeZoom)).toBe(false);
  await page.getByRole('button', { name: 'Reset skeleton view' }).click();

  await page.mouse.move(box.x + box.width * 0.65, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5, { steps: 12 });
  await page.mouse.up();
  await expect(page.getByText('ROTATED VIEW', { exact: true })).toBeVisible();
  // Dragging must not be interpreted as picking another bone.
  await expect(page).toHaveURL(/bone=sternum/);
  await page.getByRole('group', { name: 'Rotatable 3D skeleton' }).focus();
  await page.keyboard.press('Home');
  await expect(page.getByText('ANTERIOR VIEW', { exact: true })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText('ROTATED VIEW', { exact: true })).toBeVisible();
  await page.keyboard.press('Home');
  await canvas.screenshot({ path: testInfo.outputPath('skeleton-selected.png') });
  await page.screenshot({ path: testInfo.outputPath('skeleton-desktop.png'), fullPage: true });
  expect(errors).toEqual([]);
});

test('all learning entries, search, filters, deep links and next-bone navigation remain usable', async ({ page }) => {
  await openSkeleton(page, 'femur');
  const sidebar = page.getByRole('complementary', { name: 'Bone selection' });
  for (const bone of bones) {
    await sidebar.getByRole('button', { name: new RegExp(`^${bone.name}\\s`) }).click();
    await expect(page.getByRole('heading', { name: bone.name, exact: true })).toBeVisible();
    await expect(page.getByText(bone.function, { exact: true })).toBeVisible();
    await expect(page.getByText(bone.nursing, { exact: true })).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`bone=${bone.id}`));
  }
  await page.getByRole('searchbox', { name: 'Search bones' }).fill('collarbone');
  await expect(sidebar.getByRole('button')).toHaveCount(1);
  await sidebar.getByRole('button').click();
  await expect(page.getByRole('heading', { name: 'Clavicle', exact: true })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Search bones' }).fill('');
  await page.getByLabel('Body region').selectOption('Lower limbs');
  await expect(sidebar.getByRole('button')).toHaveCount(bones.filter((bone) => bone.region === 'Lower limbs').length);
  await page.getByRole('button', { name: 'Meet the next bone' }).click();
  await expect(page.getByRole('heading', { name: 'Scapula', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Scapula', exact: true })).toBeVisible();
});

test('mobile touch selection and layout work', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const canvas = await openSkeleton(page);
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  const target = await findBoneTarget('Body of sternum', box.width, box.height);
  await page.touchscreen.tap(box.x + target.x, box.y + target.y);
  await expect(page.getByRole('heading', { name: 'Sternum', exact: true })).toBeVisible();
  // Exercise the touch OrbitControls path, including two-finger pinch zoom.
  await canvas.scrollIntoViewIfNeeded();
  const touchBox = await canvas.boundingBox();
  const x = touchBox.x + touchBox.width / 2;
  const y = touchBox.y + touchBox.height / 2;
  const session = await context.newCDPSession(page);
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 75, y }] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.getByText('ROTATED VIEW', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Reset skeleton view' }).click();
  await canvas.scrollIntoViewIfNeeded();
  const beforePinch = await canvas.screenshot();
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x - 25, y }, { x: x + 25, y }] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 60, y }, { x: x + 60, y }] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(async () => (await canvas.screenshot()).equals(beforePinch)).toBe(false);
  await page.getByRole('button', { name: 'Reset skeleton view' }).click();
  await expect(page.getByRole('button', { name: 'Zoom in', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('skeleton-mobile.png'), fullPage: true });
  await context.close();
});

test('WebGL context loss keeps learning content available', async ({ page }) => {
  const canvas = await openSkeleton(page, 'tibia');
  await canvas.evaluate((element) => element.dispatchEvent(new Event('webglcontextlost', { cancelable: true })));
  await expect(page.getByText('3D view unavailable', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Tibia', exact: true })).toBeVisible();
  await page.getByRole('complementary', { name: 'Bone selection' }).getByRole('button', { name: /Femur/ }).click();
  await expect(page.getByRole('heading', { name: 'Femur', exact: true })).toBeVisible();
});

test('a browser without WebGL can still select bones and read details', async () => {
  const browser = await chromium.launch({ args: ['--disable-webgl'] });
  try {
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:4175/skeletal?bone=femur');
    await expect(page.getByText('3D view unavailable', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Femur', exact: true })).toBeVisible();
    await page.getByRole('complementary', { name: 'Bone selection' }).getByRole('button', { name: /^Tibia/ }).click();
    await expect(page.getByRole('heading', { name: 'Tibia', exact: true })).toBeVisible();
  } finally {
    await browser.close();
  }
});

test('real skull, trunk, limb, hand and foot meshes pick correctly and retain individual identities', async ({ page }, testInfo) => {
  const assetResponse = page.waitForResponse((response) => response.url().endsWith('/models/ecorche/ecorche.meshopt.glb'));
  const canvas = await openSkeleton(page);
  expect((await assetResponse).status()).toBe(200);
  const box = await canvas.boundingBox();
  for (const [label, lesson] of [
    ['Frontal bone', 'Cranium'],
    ['Left maxilla', 'Facial bones'],
    ['Left fifth rib', 'Ribs'],
    ['Ninth thoracic vertebra', 'Vertebral column'],
    ['Left hip bone', 'Pelvis'],
    ['Right femur', 'Femur'],
    ['Left scaphoid', 'Carpals'],
    ['Proximal phalanx of right index finger', 'Hand phalanges'],
    ['Proximal phalanx of left big toe', 'Foot phalanges'],
  ]) {
    const target = await findBoneTarget(label, box.width, box.height);
    await page.mouse.click(box.x + target.x, box.y + target.y);
    await expect(page.getByRole('heading', { name: lesson, exact: true })).toBeVisible();
    await expect(page.locator('.skeleton-bone-label')).toHaveText(label);
    await expect(page).toHaveURL(/mesh=FMA\d+/);
  }
  await page.reload();
  await expect(page.getByRole('button', { name: 'Focus bone', exact: true })).toBeEnabled();
  await expect(page.locator('.skeleton-bone-label')).toHaveText('Proximal phalanx of left big toe');
  const beforeFocus = await canvas.screenshot();
  await page.getByRole('button', { name: 'Focus bone', exact: true }).click();
  expect((await canvas.screenshot({ path: testInfo.outputPath('anatomical-toe-closeup.png') })).equals(beforeFocus)).toBe(false);
  await page.getByRole('button', { name: 'Reset skeleton view' }).click();
  // List selection clears the individual mesh and highlights its whole group.
  await page.getByRole('complementary', { name: 'Bone selection' }).getByRole('button', { name: /^Cranium/ }).click();
  await expect(page).not.toHaveURL(/mesh=/);
  await page.getByRole('button', { name: 'Focus bone', exact: true }).click();
  await canvas.screenshot({ path: testInfo.outputPath('anatomical-skull-closeup.png') });
  await page.getByText('3D model sources & license', { exact: true }).click();
  await expect(page.getByRole('link', { name: 'CC BY-SA 4.0', exact: true })).toBeVisible();
  await expect(page.getByText(/198 named bone meshes/)).toBeVisible();
});

test('failed anatomical asset download keeps the nursing lessons available', async ({ page }) => {
  await page.route('**/models/ecorche/ecorche.meshopt.glb', (route) => route.abort());
  await page.goto('/skeletal?bone=femur');
  await expect(page.getByText('3D view unavailable', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Femur', exact: true })).toBeVisible();
});
