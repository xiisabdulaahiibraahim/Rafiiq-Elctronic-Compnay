import { createRequire } from 'module';

const sharp = createRequire(new URL('../server/package.json', import.meta.url))('sharp');

export const makeImage = (format, color = '#93003a', size = 300) =>
  sharp({ create: { width: size, height: size, channels: 4, background: color } }).toFormat(format).toBuffer();
