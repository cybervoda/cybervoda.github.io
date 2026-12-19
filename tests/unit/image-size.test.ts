import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { imageSize, imageSizeOf } from '../../src/lib/image-size';

const file = (path: string) => fileURLToPath(new URL(`../../public/${path}`, import.meta.url));

test('reads the pixel size of a JPEG cover', () => {
  expect(imageSize(file('covers/044.jpg'))).toEqual({ width: 1200, height: 1200 });
  expect(imageSize(file('covers/sendcast.jpg'))).toEqual({ width: 1200, height: 1200 });
});

test('reads the pixel size of a PNG', () => {
  // A 3 x 2 PNG header: signature, IHDR length and type, width, height.
  const png = Buffer.from('89504e470d0a1a0a0000000d494844520000000300000002', 'hex');
  expect(imageSizeOf(png)).toEqual({ width: 3, height: 2 });
});

test('throws on a file that is neither', () => {
  expect(() => imageSizeOf(readFileSync(fileURLToPath(import.meta.url)))).toThrow();
});
