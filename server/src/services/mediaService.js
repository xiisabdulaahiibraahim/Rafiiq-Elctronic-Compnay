import multer from 'multer';
import sharp from 'sharp';
import { randomUUID } from 'crypto';
import fs from 'fs/promises';
import { config } from '../config.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { prisma } from '../utils/prisma.js';
import { DEFAULT_SECTIONS, DEFAULT_SECTION_IMAGES } from '../defaults/content.js';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_FORMATS = new Set(['jpeg', 'png', 'webp']);
const WRONG_TYPE = 'Only JPG, PNG and WebP images are allowed';
const UNUSED_GRACE_MS = 24 * 3600 * 1000;

export const uploadSingle = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxUploadBytes, files: 1 },
  fileFilter(_req, file, cb) {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) cb(null, true);
    else cb(new AppError(WRONG_TYPE, 400, 'UPLOAD_ERROR'));
  },
}).single('image');

export async function saveImage(file) {
  if (!file) throw new AppError('Choose an image to upload', 400, 'UPLOAD_ERROR');

  // Read the real format from the bytes; the browser-supplied type can be wrong.
  let data;
  try {
    const image = sharp(file.buffer);
    const { format } = await image.metadata();
    if (!ALLOWED_FORMATS.has(format)) throw new AppError(WRONG_TYPE, 400, 'UPLOAD_ERROR');
    data = await image
      .rotate()
      .resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError('This image could not be read. Try another file.', 400, 'UPLOAD_ERROR');
  }

  const filename = `${randomUUID()}.webp`;
  return prisma.media.create({
    data: {
      filename,
      originalName: file.originalname.slice(0, 200),
      mimeType: 'image/webp',
      size: data.length,
      url: `/uploads/${filename}`,
      data,
    },
    omit: { data: true },
  });
}

/** Stores one of the starting pictures from server/seed-assets and returns its address. */
export async function saveSeedImage(name) {
  const buffer = await fs.readFile(new URL(`../../seed-assets/${name}`, import.meta.url));
  return (await saveImage({ buffer, originalname: name })).url;
}

/** The original content of a section, including its pictures. */
export async function originalContent(key) {
  const content = { ...DEFAULT_SECTIONS[key] };
  for (const [field, name] of Object.entries(DEFAULT_SECTION_IMAGES[key] ?? {})) {
    content[field] = await saveSeedImage(name);
  }
  return content;
}

export const serveMedia = asyncHandler(async (req, res, next) => {
  const media = await prisma.media.findUnique({ where: { filename: req.params.filename } });
  if (!media?.data) return next();
  // File names are never reused, so browsers can keep them.
  res.set('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
  res.type(media.mimeType).send(Buffer.from(media.data));
});

/** Deletes images that no content has used for a day (replaced, removed or never saved). */
export async function removeUnusedMedia() {
  const [sections, projects, team] = await Promise.all([
    prisma.section.findMany({ select: { content: true } }),
    prisma.project.findMany({ select: { imageUrl: true } }),
    prisma.teamMember.findMany({ select: { photoUrl: true } }),
  ]);
  const used = [
    ...sections.flatMap((s) => Object.values(s.content)),
    ...projects.map((p) => p.imageUrl),
    ...team.map((t) => t.photoUrl),
  ].filter((value) => typeof value === 'string' && value.startsWith('/uploads/'));

  await prisma.media.deleteMany({
    where: { url: { notIn: used }, createdAt: { lt: new Date(Date.now() - UNUSED_GRACE_MS) } },
  });
}
