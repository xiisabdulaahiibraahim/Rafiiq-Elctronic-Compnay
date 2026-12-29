// The dashboard is in Somali; the server answers in English.
const FIXED = {
  'No connection to the server. Check your internet and try again.': 'Server-ka lama gaarin. Hubi internet-ka oo isku day mar kale.',
  'Something went wrong. Please try again.': 'Wax baa qaldamay. Fadlan isku day mar kale.',
  'Request blocked for security. Reload the page and try again.': 'Codsiga amni awgiis ayaa loo diiday. Bogga dib u fur oo isku day mar kale.',
  'This item no longer exists': 'Shaygan ma jiro mar dambe.',
  'The list has changed. Reload the page and try again.': 'Liisku wuu isbeddelay. Bogga dib u fur oo isku day mar kale.',
  'Current password is wrong': 'Password-ka hadda waa khalad. Geli kan aad ku gasho dashboard-ka.',
  'Too many failed attempts. Try again in 15 minutes.': 'Isku dayo badan oo khaldan ayaa dhacay. Isku day 15 daqiiqo ka dib.',
  'New password must be at least 10 characters': 'Password-ka cusub waa inuu ugu yaraan 10 xaraf yahay.',
  'New password must be 72 characters or fewer': 'Password-ka cusub waa inuusan 72 xaraf ka badnayn.',
  'Only JPG, PNG and WebP images are allowed': 'Kaliya sawirro JPG, PNG iyo WebP ah ayaa la oggol yahay.',
  'Image must be 5 MB or smaller': 'Sawirku waa inuu ka yar yahay 5 MB.',
  'Upload failed. Choose one image and try again.': 'Sawirka lama soo gelin. Hal sawir dooro oo isku day mar kale.',
  'This image could not be read. Try another file.': 'Sawirkan lama akhrin karo. Isku day fayl kale.',
  'WhatsApp number may only contain digits': 'Lambarka WhatsApp waa inuu tirooyin kaliya yahay.',
  'WhatsApp number must start with the country code, for example 252': 'Lambarka WhatsApp waa inuu ku bilowdaa lambarka dalka, tusaale 252.',
  'Enter a valid email address': 'Geli email sax ah.',
};
const PATTERNS = [
  [/^(Facebook|TikTok) must be a full link/, (m) => `${m[1]}: link-gu waa inuu ku bilowdaa https://`],
  [/ is required$/, () => 'Meel loo baahan yahay ayaa bannaan.'],
  [/ must be (\d+) characters or fewer$/, (m) => `Qoraalku waa inuusan ka badnayn ${m[1]} xaraf.`],
];

export function toSomali(message) {
  if (FIXED[message]) return FIXED[message];
  for (const [pattern, text] of PATTERNS) {
    const match = message.match(pattern);
    if (match) return text(match);
  }
  return message;
}
