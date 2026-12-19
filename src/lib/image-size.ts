// The pixel size of a JPEG or PNG file, read from its header at build time (for og:image:width and og:image:height).
import { readFileSync } from 'node:fs';

export type Size = { width: number; height: number };

/** Width and height from the bytes of a JPEG (its first start-of-frame marker) or a PNG (its IHDR chunk). */
export function imageSizeOf(bytes: Buffer): Size {
  if (bytes.length >= 24 && bytes.readUInt32BE(0) === 0x89504e47 && bytes.toString('latin1', 12, 16) === 'IHDR') {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let at = 2;
    while (at + 9 < bytes.length) {
      if (bytes[at] !== 0xff) break;
      const marker = bytes[at + 1];
      // SOF0 to SOF15, except DHT (C4), JPG (C8) and DAC (CC), carry the frame size.
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { width: bytes.readUInt16BE(at + 7), height: bytes.readUInt16BE(at + 5) };
      }
      at += 2 + bytes.readUInt16BE(at + 2);
    }
  }
  throw new Error('not a JPEG or PNG with a readable size');
}

/** Width and height of the JPEG or PNG at this path. */
export function imageSize(path: string): Size {
  return imageSizeOf(readFileSync(path));
}
