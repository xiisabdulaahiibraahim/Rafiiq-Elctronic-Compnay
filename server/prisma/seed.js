import bcrypt from 'bcrypt';
import '../src/config.js';
import { prisma } from '../src/utils/prisma.js';
import { originalContent, saveSeedImage } from '../src/services/mediaService.js';
import { loginSchema, newPasswordSchema } from '../src/schemas.js';
import {
  DEFAULT_SECTIONS,
  DEFAULT_SERVICES,
  DEFAULT_PROJECTS,
  DEFAULT_TEAM,
  DEFAULT_PROCESS,
  DEFAULT_VALUES,
  DEFAULT_INDUSTRIES,
  DEFAULT_WHY_US,
  HIDDEN_BY_DEFAULT,
} from '../src/defaults/content.js';

/** Creates the first admin from the environment. Does nothing once any user exists. */
async function seedAdmin() {
  if (await prisma.user.count()) {
    console.log('An admin already exists, skipped.');
    return;
  }
  const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
    throw new Error('Set ADMIN_USERNAME and ADMIN_PASSWORD to create the first admin.');
  }
  const username = loginSchema.shape.username.parse(ADMIN_USERNAME);
  const check = newPasswordSchema.safeParse(ADMIN_PASSWORD);
  if (!check.success) throw new Error(`ADMIN_PASSWORD: ${check.error.issues[0].message}`);
  await prisma.user.create({
    data: { username, passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12) },
  });
  console.log(`Admin "${username}" created.`);
}

/** Adds the starting content once. Later runs never bring back something you deleted. */
async function seedContent() {
  if (await prisma.section.count()) {
    console.log('Content already exists, skipped.');
    return;
  }
  const ordered = (items, extra = {}) => items.map((item, sortOrder) => ({ ...item, ...extra, sortOrder }));
  const sections = {};
  for (const key of Object.keys(DEFAULT_SECTIONS)) sections[key] = await originalContent(key);
  const projects = [];
  for (const { image, ...project } of DEFAULT_PROJECTS) {
    projects.push({ ...project, imageUrl: await saveSeedImage(image) });
  }
  const team = [];
  for (const { photo, ...member } of DEFAULT_TEAM) {
    team.push({ ...member, photoUrl: photo ? await saveSeedImage(photo) : null });
  }
  await prisma.$transaction([
    prisma.section.createMany({
      data: Object.entries(sections).map(([key, content]) => ({
        key,
        content,
        visible: !HIDDEN_BY_DEFAULT.has(key),
      })),
    }),
    prisma.service.createMany({ data: ordered(DEFAULT_SERVICES) }),
    prisma.project.createMany({ data: ordered(projects) }),
    prisma.teamMember.createMany({ data: ordered(team) }),
    prisma.sectionItem.createMany({
      data: [
        ...ordered(DEFAULT_PROCESS, { sectionKey: 'process' }),
        ...ordered(DEFAULT_VALUES, { sectionKey: 'values' }),
        ...ordered(DEFAULT_INDUSTRIES, { sectionKey: 'industries' }),
        ...ordered(DEFAULT_WHY_US, { sectionKey: 'whyUs' }),
      ],
    }),
  ]);
  console.log('Starting content added.');
}

try {
  await seedAdmin();
  await seedContent();
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
