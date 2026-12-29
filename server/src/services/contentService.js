import { prisma } from '../utils/prisma.js';
import { DEFAULT_SECTIONS, HIDDEN_BY_DEFAULT } from '../defaults/content.js';

const byOrder = { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] };

function withDefaults(key, row) {
  return {
    content: { ...DEFAULT_SECTIONS[key], ...row?.content },
    visible: row?.visible ?? !HIDDEN_BY_DEFAULT.has(key),
  };
}

export async function getPublicContent() {
  const [sections, services, projects, team, sectionItems] = await Promise.all([
    prisma.section.findMany(),
    prisma.service.findMany({ ...byOrder, select: { id: true, title: true, description: true, icon: true } }),
    prisma.project.findMany({ ...byOrder, select: { id: true, title: true, tagline: true, imageUrl: true } }),
    prisma.teamMember.findMany({ ...byOrder, select: { id: true, name: true, skill: true, photoUrl: true } }),
    prisma.sectionItem.findMany({
      ...byOrder,
      select: { id: true, sectionKey: true, title: true, description: true },
    }),
  ]);

  const lists = { services, projects, team };
  for (const key of ['process', 'values', 'industries', 'whyUs']) {
    lists[key] = sectionItems.filter((item) => item.sectionKey === key);
  }

  return Object.fromEntries(
    Object.keys(DEFAULT_SECTIONS).map((key) => {
      const section = withDefaults(key, sections.find((s) => s.key === key));
      // Hidden sections stay private: only the fact that they are hidden is sent.
      // Brand and contact details are kept because the header, hero button and footer use them.
      if (!section.visible && key !== 'contact' && key !== 'brand') return [key, { visible: false }];
      return [key, lists[key] ? { ...section, items: lists[key] } : section];
    })
  );
}

export async function getSection(key) {
  return { key, ...withDefaults(key, await prisma.section.findUnique({ where: { key } })) };
}

export async function updateSection(key, data) {
  const row = await prisma.section.upsert({
    where: { key },
    create: { key, content: DEFAULT_SECTIONS[key], visible: !HIDDEN_BY_DEFAULT.has(key), ...data },
    update: data,
  });
  return { key, ...withDefaults(key, row) };
}

export async function getOverview() {
  const [messages, unread, services, projects, team, sections] = await Promise.all([
    prisma.message.count(),
    prisma.message.count({ where: { read: false } }),
    prisma.service.count(),
    prisma.project.findMany({ select: { imageUrl: true } }),
    prisma.teamMember.findMany({ select: { photoUrl: true } }),
    Promise.all(Object.keys(DEFAULT_SECTIONS).map(getSection)),
  ]);
  const section = Object.fromEntries(sections.map((s) => [s.key, s]));

  return {
    stats: { messages, unread, services, projects: projects.length, team: team.length },
    visibility: Object.fromEntries(sections.map((s) => [s.key, s.visible])),
    missing: {
      logo: !section.brand.content.logoUrl,
      projectImages: projects.filter((p) => !p.imageUrl).length,
      teamPhotos: team.filter((t) => !t.photoUrl).length,
      facebook: !section.contact.content.facebook,
      tiktok: !section.contact.content.tiktok,
    },
  };
}
