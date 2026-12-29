/** Describes every editable page. SectionPage and ListPage build their forms from this. */

const text = (key, label, maxLength, extra) => ({ key, label, maxLength, required: true, ...extra });
const optionalText = (key, label, maxLength, extra) => text(key, label, maxLength, { required: false, ...extra });
const area = (key, label, maxLength, extra) => text(key, label, maxLength, { type: 'textarea', rows: 4, ...extra });
const image = (key, label, extra) => ({ key, label, type: 'image', ...extra });

// The labels used in most forms.
const TITLE = 'Cinwaan / Magac';
const TEXT = 'Qoraal / Xirfad';
const IMAGE = 'Sawir';

export const SECTION_PAGES = [
  {
    path: 'brand',
    key: 'brand',
    title: 'Logo & Brand',
    alwaysVisible: true,
    fields: [
      text('siteName', TITLE, 60),
      area('footerText', TEXT, 300, { required: false, hint: 'Wuxuu ka muuqdaa hoosta website-ka.' }),
      image('logoUrl', IMAGE, { fit: 'contain', hint: 'Wuxuu ka muuqdaa website-ka, bogga Login iyo dashboard-ka.' }),
      { key: 'showName', label: 'Magaca ku muuji logo-ga agtiisa', type: 'switch' },
      image('faviconUrl', 'Astaanta tab-ka browser-ka', { hint: 'Haddii ay bannaan tahay, logo-ga ayaa la isticmaalaa.', fit: 'contain' }),
      text('seoTitle', 'Cinwaanka Google', 90, { hint: 'Wuxuu ka muuqdaa Google iyo tab-ka browser-ka.' }),
      area('seoDescription', 'Sharraxaadda Google', 200, { rows: 3, hint: 'Qoraalka gaaban ee Google ka hoos muuqda cinwaanka.' }),
      image('shareImageUrl', 'Sawirka link-ga la wadaago', { hint: 'Cabbirka ugu fiican waa 1200 × 630.' }),
    ],
  },
  {
    path: 'hero',
    key: 'hero',
    title: 'Hero',
    fields: [
      area('headline', TITLE, 120, { rows: 3, hint: 'Riix Enter meesha aad rabto in sadar cusub ka bilaabmo.' }),
      area('subheadline', TEXT, 300, { required: false, rows: 3 }),
      image('imageUrl', IMAGE, { hint: 'Wuxuu ka muuqdaa dhinaca midig. Ka tag haddii aad rabto midabka RAFIIQ.' }),
      text('primaryCta', 'Badhanka 1aad', 40, { hint: 'Wuxuu geeyaa Projects.' }),
      text('secondaryCta', 'Badhanka WhatsApp', 40, { hint: 'Wuxuu isticmaalaa lambarka ku jira Contact.' }),
    ],
  },
  {
    path: 'about',
    key: 'about',
    title: 'About',
    fields: [text('title', TITLE, 120), area('body', TEXT, 2000), image('imageUrl', IMAGE)],
  },
  {
    path: 'mission-vision',
    key: 'missionVision',
    title: 'Mission & Vision',
    fields: [text('title', TITLE, 120)],
    pairs: [
      ['missionTitle', 'mission'],
      ['visionTitle', 'vision'],
    ],
  },
  {
    path: 'contact',
    key: 'contact',
    title: 'Contact',
    visibilityHint: 'Haddii aad qariso, badhanka WhatsApp ee Hero wuu sii shaqaynayaa.',
    fields: [
      text('title', TITLE, 120),
      text('whatsapp', 'WhatsApp (tirooyin kaliya)', 30, { type: 'tel', inputMode: 'numeric', hint: 'Ku bilow lambarka dalka, tusaale 252.' }),
      text('email', 'Email', 200, { type: 'email' }),
      text('location', 'Goobta', 120),
      optionalText('facebook', 'Facebook link', 300, { type: 'url', placeholder: 'https://www.facebook.com/…', hint: 'Bannaan ka dhig si aanu u muuqan.' }),
      optionalText('tiktok', 'TikTok link', 300, { type: 'url', placeholder: 'https://www.tiktok.com/@…', hint: 'Bannaan ka dhig si aanu u muuqan.' }),
    ],
  },
];

const items = (key, path, title) => ({
  path,
  key,
  title,
  endpoint: `/api/admin/items/${key}`,
  name: 'title',
  detail: 'description',
  fields: [text('title', TITLE, 120), area('description', TEXT, 1000, { required: key === 'process' })],
});

export const LIST_PAGES = [
  {
    path: 'services',
    key: 'services',
    title: 'Services',
    endpoint: '/api/admin/services',
    name: 'title',
    detail: 'description',
    icon: 'icon',
    fields: [
      text('title', TITLE, 120),
      area('description', TEXT, 500, { rows: 3 }),
      { key: 'icon', label: 'Astaan', type: 'icon', initial: 'sparkles' },
    ],
  },
  {
    path: 'projects',
    key: 'projects',
    title: 'Projects',
    endpoint: '/api/admin/projects',
    name: 'title',
    detail: 'tagline',
    image: 'imageUrl',
    fields: [text('title', TITLE, 120), text('tagline', TEXT, 200), image('imageUrl', IMAGE)],
  },
  items('process', 'process', 'Process'),
  {
    path: 'team',
    key: 'team',
    title: 'Team',
    endpoint: '/api/admin/team',
    name: 'name',
    detail: 'skill',
    image: 'photoUrl',
    fields: [text('name', TITLE, 120), text('skill', TEXT, 200), image('photoUrl', IMAGE, { hint: 'Sawir afar gees ah ayaa ugu fiican.' })],
  },
  items('values', 'values', 'Values'),
  items('industries', 'industries', 'Industries'),
  items('whyUs', 'why-us', 'Why us'),
];

export const HEADING_FIELDS = [text('title', TITLE, 120)];
