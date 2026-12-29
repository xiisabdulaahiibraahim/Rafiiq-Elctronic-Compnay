/** Text used on first install and by "Reset to defaults". */
export const DEFAULT_SECTIONS = {
  brand: {
    siteName: 'RAFIIQ',
    logoUrl: '',
    showName: true,
    faviconUrl: '',
    footerText: 'RAFIIQ Marketing Agency',
    seoTitle: 'RAFIIQ Marketing Agency | Mogadishu, Somalia',
    seoDescription:
      'RAFIIQ is a marketing agency in Mogadishu, Somalia. Websites, branding, video, advertising and social media content for business growth.',
    shareImageUrl: '',
  },
  hero: {
    headline: 'Creative work &\nmarketing\nsolutions',
    subheadline: 'A marketing agency for business growth. Creative, marketing, content and design.',
    primaryCta: 'View our work',
    secondaryCta: 'Chat on WhatsApp',
    imageUrl: '',
  },
  about: {
    title: 'About RAFIIQ',
    body: 'RAFIIQ is a marketing agency dedicated to helping businesses build strong brands, connect with their audience, and grow through strategic marketing and creative solutions.',
    imageUrl: '',
  },
  missionVision: {
    title: 'Mission & vision',
    missionTitle: 'Our mission',
    mission:
      'To empower businesses through strategic marketing, creative communication, and effective digital solutions.',
    visionTitle: 'Our vision',
    vision:
      'To become a trusted marketing agency recognized for creative excellence, strategic thinking, and meaningful contributions to business growth.',
  },
  services: { title: 'What we do', intro: '' },
  projects: { title: 'Selected projects', intro: '' },
  process: { title: 'Our creative process', intro: '' },
  contact: {
    title: 'Let’s work together',
    intro: '',
    whatsapp: '252610223191',
    email: 'rafiiqcreative@gmail.com',
    location: 'Mogadishu, Somalia',
    facebook: '',
    tiktok: '',
  },
  team: { title: 'Our team', intro: '' },
  values: { title: 'Core values', intro: '' },
  industries: { title: 'Industries', intro: '' },
  whyUs: { title: 'Why choose RAFIIQ', intro: '' },
};

export const HIDDEN_BY_DEFAULT = new Set(['values', 'industries', 'whyUs']);

export const DEFAULT_SERVICES = [
  {
    title: 'Website Development',
    description: 'Fast, responsive websites that turn visitors into customers.',
    icon: 'laptop',
  },
  {
    title: 'Marketing',
    description: 'Strategy and campaigns that put your brand in front of the right people.',
    icon: 'megaphone',
  },
  {
    title: 'Advertising Production',
    description: 'Adverts that get noticed, from idea to final artwork.',
    icon: 'target',
  },
  {
    title: 'Branding & Graphic Design',
    description: 'Logos and visual identities people remember.',
    icon: 'palette',
  },
  {
    title: 'Video Production & Editing',
    description: 'Filming and editing that tell your story.',
    icon: 'clapperboard',
  },
  {
    title: 'Social Media Content',
    description: 'Fresh content that keeps your audience engaged.',
    icon: 'smartphone',
  },
  {
    title: 'Performance Reporting',
    description: 'Clear numbers showing what works.',
    icon: 'chart',
  },
];

/** Pictures in server/seed-assets that the seed script uploads into a section. */
export const DEFAULT_SECTION_IMAGES = {
  brand: { logoUrl: 'logo.png' },
  about: { imageUrl: 'about.png' },
};

export const DEFAULT_PROJECTS = [
  {
    title: 'BEYTII GROUP',
    image: 'project-beytii.png',
    tagline: 'Home Decor & Lifestyle',
  },
  {
    title: 'LIYANA CAFE',
    image: 'project-liyana.png',
    tagline: 'Coffee Shop Brand',
  },
  {
    title: 'GURIZONE',
    image: 'project-gurizone.png',
    tagline: 'Real Estate Brand',
  },
  {
    title: 'HIMILO ACADEMY',
    image: 'project-himilo.png',
    tagline: 'Education & Training',
  },
];

/** The last two are labelled placeholders: replace them in the dashboard. */
export const DEFAULT_TEAM = [
  { name: 'Ahmedhiisabdulaah', skill: 'Web developer', photo: 'team-1.png' },
  { name: 'Abdulqaadir', skill: 'Marketing', photo: 'team-2.png' },
  { name: 'Magaca qofka 3', skill: 'Xirfaddiisa' },
  { name: 'Magaca qofka 4', skill: 'Xirfaddiisa' },
];

export const DEFAULT_PROCESS = [
  {
    title: 'Discover',
    description: 'Understand the brand, goals, and audience.',
  },
  {
    title: 'Plan',
    description: 'Develop a clear strategy and creative direction.',
  },
  {
    title: 'Create',
    description: 'Design high-quality content and campaign assets.',
  },
  {
    title: 'Launch',
    description: 'Execute and publish across the right channels.',
  },
  {
    title: 'Measure',
    description: 'Track performance and optimize for better results.',
  },
];

export const DEFAULT_VALUES = ['Creativity', 'Strategy', 'Quality', 'Collaboration', 'Innovation', 'Accountability'].map(
  (title) => ({ title, description: '' })
);

export const DEFAULT_INDUSTRIES = ['Retail & E-commerce', 'Real Estate', 'Food & Beverage', 'Education'].map((title) => ({
  title,
  description: '',
}));

export const DEFAULT_WHY_US = [
  { title: 'Strategy Driven', description: 'Clear plans that deliver real business results.' },
  { title: 'Creative Solutions', description: 'Ideas that make your brand stand out.' },
  { title: 'Growth Focused', description: 'Marketing that increases visibility and sales.' },
];
