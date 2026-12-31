import { expect } from '@mobilewright/test';
import type { Locator, Screen } from '@mobilewright/core';

// keyboard.hide() attaches lldb to the app on iOS, which times out on CI runners. Return closes
// the keyboard there, as every field in the app is a single line.
async function hideKeyboard(screen: Screen, ios: boolean) {
  if (!(await screen.keyboard.isVisible())) {
    return;
  }
  if (ios) {
    await screen.pressButton('ENTER');
  } else {
    await screen.keyboard.hide();
  }
}

// fill() has been reported to write into the previously focused field on Android, so wait for
// focus first: https://github.com/mobile-next/mobilewright/issues/494
export async function typeInto(
  screen: Screen,
  field: Locator,
  text: string,
  { mask, ios = false }: { mask?: boolean; ios?: boolean } = {},
) {
  await field.tap();
  await expect(field).toBeFocused();
  await field.fill(text, { mask });
  if (!mask) {
    await expect(field).toHaveValue(text);
  }
  await hideKeyboard(screen, ios);
  if (!mask) {
    // Closing the keyboard must not change what was typed.
    await expect(field).toHaveValue(text);
  }
}

// A shorter, slower swipe than the default, so it doesn't fling past the target. The default
// is also reported as too quick for some React Native forms:
// https://github.com/mobile-next/mobilewright/issues/485
export async function scrollTo(screen: Screen, target: Locator, maxSwipes = 6) {
  for (let swipe = 0; swipe < maxSwipes && !(await target.isVisible()); swipe++) {
    await screen.swipe('up', { distance: 500, duration: 600 });
  }
  await expect(target).toBeVisible();
}

// Drags down and rests there before letting go, like a finger. A plain swipe didn't start the
// refresh on iOS.
export async function pullToRefresh(screen: Screen, list: Locator) {
  const box = await list.boundingBox();
  const x = Math.round(box.x + box.width / 2);
  const top = Math.round(box.y + box.height * 0.15);
  const bottom = top + Math.round(box.height * 0.6);
  await screen.gesture({
    pointers: [
      [
        { x, y: top, time: 0 },
        { x, y: Math.round((top + bottom) / 2), time: 300 },
        { x, y: bottom, time: 600 },
        { x, y: bottom, time: 900 },
      ],
    ],
  });
}

/** Draws a zig-zag across the element with one finger. */
export async function scribble(screen: Screen, pad: Locator) {
  const box = await pad.boundingBox();
  const points = Array.from({ length: 12 }, (_, i) => ({
    x: Math.round(box.x + box.width * (0.1 + i * 0.07)),
    y: Math.round(box.y + box.height * (i % 2 ? 0.3 : 0.7)),
    time: i * 40,
  }));
  await screen.gesture({ pointers: [points] });
}

/** A point inside an element, as fractions of its width and height. */
export async function pointIn(element: Locator, fx: number, fy: number) {
  const box = await element.boundingBox();
  return { x: Math.round(box.x + box.width * fx), y: Math.round(box.y + box.height * fy) };
}
