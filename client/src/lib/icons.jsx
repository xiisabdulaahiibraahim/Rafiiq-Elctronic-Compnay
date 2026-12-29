/** Icon names are stored in the database; the pictures come from the visitor's device. */
export const SERVICE_ICONS = {
  laptop: '💻',
  megaphone: '📣',
  target: '🎯',
  palette: '🎨',
  clapperboard: '🎬',
  smartphone: '📱',
  chart: '📊',
  camera: '📷',
  pen: '✏️',
  printer: '🖨️',
  globe: '🌍',
  search: '🔍',
  lightbulb: '💡',
  mail: '✉️',
  mic: '🎤',
  shop: '🛍️',
  handshake: '🤝',
  sparkles: '✨',
};

export function ServiceIcon({ name, size = 24 }) {
  return (
    <span aria-hidden="true" className="block leading-none" style={{ fontSize: size }}>
      {SERVICE_ICONS[name] || SERVICE_ICONS.sparkles}
    </span>
  );
}
