const VARIANTS = {
  primary: 'bg-crimson text-white hover:bg-maroon',
  secondary: 'bg-blush text-ink hover:bg-pink/60',
  ghost: 'text-maroon hover:bg-blush',
  danger: 'bg-crimson text-white hover:bg-maroon',
};

/** Renders a link when `href` is given, otherwise a button. */
export default function Button({ variant = 'primary', className = '', href, ...props }) {
  const classes = `inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${VARIANTS[variant]} ${className}`;
  if (!href) return <button type="button" className={classes} {...props} />;
  const external = /^https?:/.test(href) && { target: '_blank', rel: 'noreferrer' };
  return <a href={href} className={classes} {...external} {...props} />;
}
