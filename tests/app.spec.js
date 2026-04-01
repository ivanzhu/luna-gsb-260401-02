const { test, expect } = require('@playwright/test');

test.describe('星空粒子页面测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:8080');
  });

  test('页面应该正确加载并显示Canvas', async ({ page }) => {
    const canvas = page.locator('#starCanvas');
    await expect(canvas).toBeVisible();
    
    const box = await canvas.boundingBox();
    expect(box.width).toBeGreaterThan(0);
    expect(box.height).toBeGreaterThan(0);
  });

  test('控制面板应该显示', async ({ page }) => {
    await expect(page.locator('.control-panel')).toBeVisible();
    await expect(page.getByText('星空控制台')).toBeVisible();
  });

  test('信息面板应该显示', async ({ page }) => {
    await expect(page.locator('.info-panel')).toBeVisible();
    await expect(page.getByText('移动鼠标与粒子交互')).toBeVisible();
  });

  test('粒子数量滑块应该工作', async ({ page }) => {
    const slider = page.locator('#particleCount');
    await expect(slider).toBeVisible();
    
    const initialValue = await slider.inputValue();
    expect(initialValue).toBe('200');
  });

  test('点击切换引力/排斥按钮应显示Toast', async ({ page }) => {
    page.on('dialog', dialog => dialog.accept());
    
    await page.locator('#toggleGravity').click();
    
    const toast = page.locator('#toast');
    await expect(toast).toBeVisible();
  });

  test('点击旋转按钮应显示Toast', async ({ page }) => {
    await page.locator('#toggleRotation').click();
    
    const toast = page.locator('#toast');
    await expect(toast).toBeVisible();
  });

  test('点击重置按钮应显示Toast', async ({ page }) => {
    await page.locator('#resetStars').click();
    
    const toast = page.locator('#toast');
    await expect(toast).toBeVisible();
  });

  test('Canvas点击应创建新粒子', async ({ page }) => {
    const canvas = page.locator('#starCanvas');
    
    await canvas.click({ position: { x: 100, y: 100 } });
    
    const toast = page.locator('#toast');
    await expect(toast).toContainText('新星诞生');
  });

  test('所有控制面板按钮都存在', async ({ page }) => {
    await expect(page.locator('#toggleGravity')).toBeVisible();
    await expect(page.locator('#toggleRotation')).toBeVisible();
    await expect(page.locator('#resetStars')).toBeVisible();
  });

  test('所有滑块都有对应的数值显示', async ({ page }) => {
    await expect(page.locator('#particleValue')).toBeVisible();
    await expect(page.locator('#distanceValue')).toBeVisible();
    await expect(page.locator('#strengthValue')).toBeVisible();
  });
});
