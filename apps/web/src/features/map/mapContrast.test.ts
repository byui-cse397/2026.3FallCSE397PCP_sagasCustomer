import { brandColors } from '../../../tailwind.config';
import { expect, it } from 'vitest';

function luminance(color: string) {
  const channels = [1, 3, 5].map((offset) => {
    const channel = Number.parseInt(color.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (channels[0] ?? 0) +
    0.7152 * (channels[1] ?? 0) + 0.0722 * (channels[2] ?? 0);
}

function contrast(first: string, second: string) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

it('meets AA for archive text, links, marker labels and focus rings on paper', () => {
  expect(contrast(brandColors.ink, brandColors.paper)).toBeGreaterThanOrEqual(4.5);
  expect(contrast(brandColors.red, brandColors.paper)).toBeGreaterThanOrEqual(4.5);
  expect(contrast(brandColors['red-on-ink'], brandColors.ink)).toBeGreaterThanOrEqual(3);
});
