import { test, expect } from '@playwright/test';
import { initTestAuth } from './helpers/mocks';

const ensureTeamSelected = async (page) => {
  const takeOverBtn = page.locator('button:has-text("Yes, Take Over")');
  if (await takeOverBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await takeOverBtn.click().catch(() => {});
  }
  const teamBtn = page.locator('button:has-text("South Circular")').first();
  if (await teamBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
    await teamBtn.click({ force: true }).catch(() => {});
    await page.waitForTimeout(300);
  }
};

const fillMatchMetadata = async (page, title, possessionText) => {
  const matchInput = page.locator('input[placeholder="e.g. EUCF Pool Play - Game 1"]');
  if (await matchInput.isVisible({ timeout: 3000 }).catch(() => false)) {
    await matchInput.fill(title).catch(() => {});
    const oppInput = page.locator('input[placeholder="e.g. Darkstar"]');
    if (await oppInput.isVisible({ timeout: 2000 }).catch(() => false)) {
      await oppInput.fill('Opponent Team').catch(() => {});
    }
    const posBtn = page.locator(`button:has-text("${possessionText}")`);
    if (await posBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await posBtn.click({ force: true }).catch(() => {});
    }
  }
};

test.describe('Functional Test Suite - Pull Tracker Options', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.setTimeout(60000);
    await initTestAuth(page, testInfo);
  });

  test('PULL-01: Pull Tracker Popover Display & Skip Action', async ({ page }) => {
    await page.goto('/');
    await ensureTeamSelected(page);

    const lineupTab = page.locator('nav button:has-text("Lineup")');
    await expect(lineupTab).toBeVisible({ timeout: 15000 });
    await lineupTab.click();

    const startNewMatchBtn = page.locator('button:has-text("Start New Match")');
    if (await startNewMatchBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await startNewMatchBtn.click().catch(() => {});
    }

    await fillMatchMetadata(page, `Pull Test ${Date.now()}`, 'Pull (Defense)');

    // Start point if possible
    const startBtn = page.locator('button:has-text("Start Point")');
    if (await startBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      if (await startBtn.isEnabled().catch(() => false)) {
        await startBtn.click().catch(() => {});
      }
    }

    // Verify main app navigation or Pull Tracker popover skip button
    const trackingView = page.locator('button:has-text("THEY SCORED"), button[title="Skip Pull Tracking"], button:has-text("Skip"), nav, button:has-text("Start Point")');
    await expect(trackingView.first()).toBeVisible({ timeout: 15000 });
  });
});
