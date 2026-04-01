const { test, expect } = require('@playwright/test');

test.describe('星空粒子页面测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('file://' + __dirname + '/../index.html');
  });

  test('页面应该正常加载并显示标题', async ({ page }) => {
    await expect(page.locator('.card-title')).toContainText('星空粒子');
  });

  test('canvas 元素应该存在', async ({ page }) => {
    await expect(page.locator('#canvas')).toBeVisible();
  });

  test('控制面板应该包含所有按钮', async ({ page }) => {
    await expect(page.locator('#btn-gravity')).toBeVisible();
    await expect(page.locator('#btn-repulsion')).toBeVisible();
    await expect(page.locator('#btn-trail')).toBeVisible();
    await expect(page.locator('#btn-reset')).toBeVisible();
  });

  test('点击引力模式按钮应该显示 toast', async ({ page }) => {
    await page.click('#btn-gravity');
    await expect(page.locator('#toast')).toBeVisible();
  });

  test('点击排斥模式按钮应该显示 toast', async ({ page }) => {
    await page.click('#btn-repulsion');
    await expect(page.locator('#toast')).toBeVisible();
  });

  test('点击切换轨迹按钮应该显示 toast', async ({ page }) => {
    await page.click('#btn-trail');
    await expect(page.locator('#toast')).toBeVisible();
  });

  test('点击重置星空按钮应该显示 toast', async ({ page }) => {
    await page.click('#btn-reset');
    await expect(page.locator('#toast')).toBeVisible();
  });
});
