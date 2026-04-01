const { test, expect } = require('@playwright/test');

test.describe('星空粒子页面测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/index.html');
  });

  test('页面应该正确加载并显示标题', async ({ page }) => {
    await expect(page).toHaveTitle(/星空粒子/);
    await expect(page.getByText('星空粒子')).toBeVisible();
  });

  test('画布应该存在并正确渲染', async ({ page }) => {
    const canvas = page.locator('#starCanvas');
    await expect(canvas).toBeVisible();
  });

  test('控制面板应该包含所有控制元素', async ({ page }) => {
    await expect(page.getByText('星空控制台')).toBeVisible();
    await expect(page.getByText('粒子数量')).toBeVisible();
    await expect(page.getByText('连线距离')).toBeVisible();
    await expect(page.getByText('引力强度')).toBeVisible();
    await expect(page.getByText('旋转速度')).toBeVisible();
  });

  test('点击重置按钮应该显示toast提示', async ({ page }) => {
    await page.getByRole('button', { name: '重置' }).click();
    await expect(page.locator('#toast')).toBeVisible();
  });

  test('点击暂停按钮应该切换状态', async ({ page }) => {
    const pauseBtn = page.getByRole('button', { name: '暂停' });
    await pauseBtn.click();
    await expect(page.getByRole('button', { name: '播放' })).toBeVisible();
  });

  test('滑动粒子数量滑块应该更新数值', async ({ page }) => {
    const slider = page.locator('#particleCount');
    await slider.fill('300');
    await expect(page.locator('#particleCountValue')).toHaveText('300');
  });
});
