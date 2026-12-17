// The briefing page in desktop Chromium, with the same checks as the device test.
import { expect, test } from '@playwright/test';
import { failsWithAWrongAnswer, passesWithCorrectAnswers } from '../specs/briefingSpec';

test.beforeEach(async ({ page }) => {
  await page.goto('/briefing');
});

test('passes with the right answers', async ({ page }) => {
  await passesWithCorrectAnswers(page, expect);
});

test('does not pass with a wrong answer', async ({ page }) => {
  await failsWithAWrongAnswer(page, expect);
});
