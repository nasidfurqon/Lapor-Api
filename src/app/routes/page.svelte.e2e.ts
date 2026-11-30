import { expect, test } from '@playwright/test';

// UC-02: "/" kosong; restoreSession() tanpa token membuka layar Masuk (research R-06).
test('has expected h1', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('h1')).toHaveText('Masuk');
});
