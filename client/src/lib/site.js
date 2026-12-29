const digits = (number) => (number || '').replace(/\D/g, '');

export const formatPhone = (number) => `+${digits(number)}`;

export const whatsappLink = (number, text) => {
  const url = `https://wa.me/${digits(number)}`;
  return text ? `${url}?text=${encodeURIComponent(text)}` : url;
};

/** Turns a number typed by a visitor into one WhatsApp accepts. Local numbers are taken as Somali. */
export function internationalPhone(phone) {
  const number = digits(phone);
  if (phone.trim().startsWith('+') || number.startsWith('252')) return number;
  if (number.startsWith('00')) return number.slice(2);
  if (number.startsWith('0')) return `252${number.slice(1)}`;
  return number.length === 9 ? `252${number}` : number;
}
