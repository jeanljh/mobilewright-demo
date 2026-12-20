import type { Device, Screen } from '@mobilewright/core';

type Nodes = Awaited<ReturnType<Screen['viewTree']>>;

/** What the device is showing, for failure messages. CI logs have no screenshots. */
export async function describeScreen(device: Device, screen: Screen) {
  const front = await device.getForegroundApp().then(
    app => app.bundleId,
    () => 'unknown',
  );
  const texts = new Set<string>();
  const collect = (nodes: Nodes) => {
    for (const node of nodes) {
      const text = node.label || node.text;
      if (text) {
        texts.add(text);
      }
      collect(node.children);
    }
  };
  collect(await screen.viewTree().catch(() => []));
  return `In front: ${front}. On screen: ${[...texts].slice(0, 12).join(' | ') || 'nothing'}`;
}
