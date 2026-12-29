import { z } from 'zod';

const required = (label, max) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`);
const optional = (label, max) =>
  z.string().trim().max(max, `${label} must be ${max} characters or fewer`).default('');
const image = z
  .string()
  .regex(/^(\/uploads\/[\w-]+\.webp)?$/, 'Upload the image again')
  .nullish()
  .transform((value) => value || '');
const nullableImage = image.transform((value) => value || null);
// Only https links, so a saved value can never run script when clicked.
const link = (label) =>
  z
    .string()
    .trim()
    .max(300)
    .refine((v) => !v || (/^https:\/\//i.test(v) && URL.canParse(v)), `${label} must be a full link starting with https://`)
    .default('');

const listHeading = z.object({ title: required('Heading', 120), intro: optional('Introduction', 400) });

export const sectionSchemas = {
  brand: z.object({
    siteName: required('Site name', 60),
    logoUrl: image,
    showName: z.boolean().default(true),
    faviconUrl: image,
    footerText: optional('Footer description', 300),
    seoTitle: required('Search title', 90),
    seoDescription: required('Search description', 200),
    shareImageUrl: image,
  }),
  hero: z.object({
    headline: required('Headline', 120),
    subheadline: optional('Subheading', 300),
    primaryCta: required('First button', 40),
    secondaryCta: required('WhatsApp button', 40),
    imageUrl: image,
  }),
  about: z.object({ title: required('Heading', 120), body: required('Text', 2000), imageUrl: image }),
  missionVision: z.object({
    title: required('Section heading', 120),
    // Either one can be removed in the dashboard.
    missionTitle: optional('Mission heading', 80),
    mission: optional('Mission', 800),
    visionTitle: optional('Vision heading', 80),
    vision: optional('Vision', 800),
  }),
  contact: z.object({
    title: required('Heading', 120),
    intro: optional('Introduction', 400),
    // Saved as digits only; "+", spaces and dashes may be typed.
    whatsapp: required('WhatsApp number', 30)
      .refine((v) => /^\+?[\d\s()-]+$/.test(v), 'WhatsApp number may only contain digits')
      .transform((v) => v.replace(/\D/g, ''))
      .refine((v) => /^[1-9]\d{9,14}$/.test(v), 'WhatsApp number must start with the country code, for example 252'),
    email: required('Email', 200).email('Enter a valid email address'),
    location: required('Location', 120),
    facebook: link('Facebook'),
    tiktok: link('TikTok'),
  }),
  services: listHeading,
  projects: listHeading,
  process: listHeading,
  team: listHeading,
  values: listHeading,
  industries: listHeading,
  whyUs: listHeading,
};

export const listSchemas = {
  services: z.object({
    title: required('Title', 120),
    description: required('Description', 500),
    icon: z.string().regex(/^[\w-]{1,60}$/, 'Choose an icon'),
  }),
  projects: z.object({ title: required('Name', 120), tagline: required('Category', 200), imageUrl: nullableImage }),
  team: z.object({ name: required('Name', 120), skill: required('Skill', 200), photoUrl: nullableImage }),
  items: z.object({ title: required('Title', 120), description: optional('Description', 1000) }),
};

export const visibilitySchema = z.object({ visible: z.boolean() });
export const reorderSchema = z.object({ orderedIds: z.array(z.string()).min(1).max(500) });
export const readSchema = z.object({ read: z.boolean() });

export const contactSchema = z.object({
  name: required('Name', 120),
  email: optional('Email', 200).pipe(z.union([z.literal(''), z.email('Enter a valid email address')])),
  phone: optional('Phone', 40),
  message: required('Message', 5000).pipe(z.string().min(5, 'Write a slightly longer message')),
  // Hidden from people; only bots fill it in.
  website: z.string().max(500).default(''),
}).refine((v) => v.phone || v.email, { path: ['phone'], message: 'Phone number is required' });

export const loginSchema = z.object({
  username: required('Username', 100),
  password: z.string().min(1, 'Password is required').max(200),
});
// bcrypt only uses the first 72 bytes of a password.
export const newPasswordSchema = z
  .string()
  .min(10, 'New password must be at least 10 characters')
  .refine((v) => Buffer.byteLength(v) <= 72, 'New password must be 72 characters or fewer');
export const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required').max(200),
  newPassword: newPasswordSchema,
});
