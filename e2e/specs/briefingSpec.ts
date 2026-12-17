// Shared by the device test (Mobilewright) and the desktop test (Playwright), which both
// pass in `page` and `expect`.
import type { Expect, Page } from '@playwright/test';

const correctAnswers = ['At least two', '12 m/s', 'Lock the rotor'];
const wrongAnswers = ['At least two', '25 m/s', 'Lock the rotor'];

async function answerBriefing(page: Page, answers: string[]) {
  for (const answer of answers) {
    await page.getByLabel(answer).click();
  }
  await page.getByRole('button', { name: 'Check answers' }).click();
}

export async function passesWithCorrectAnswers(page: Page, expect: Expect) {
  await expect(page.getByRole('heading', { name: 'Safety briefing' })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await answerBriefing(page, correctAnswers);
  await expect(page.getByRole('status')).toHaveText('Briefing passed');
}

export async function failsWithAWrongAnswer(page: Page, expect: Expect) {
  await answerBriefing(page, wrongAnswers);
  await expect(page.getByRole('status')).toContainText('Not quite');
}
