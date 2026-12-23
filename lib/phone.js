// One place to turn the saved phone number into a tel: link.
// "+1 (437) 320-4797", "437-320-4797" and "14373204797" all become tel:+14373204797.
export function telHref(phone = '') {
  const digits = String(phone).replace(/\D/g, '');
  if (!digits) return '#';
  return `tel:+${digits.length === 10 ? `1${digits}` : digits}`;
}

// Shown only if the saved phone number can't be loaded.
export const FALLBACK_PHONE = '(289) 434-2224';

// The phone number saved in Admin › Settings is the only one the site shows. Numbers typed into
// page text, FAQs, banners or Facebook posts are swapped for it, so changing it once changes it
// everywhere. `anyNumber` swaps every phone number (service and town pages, where the only number
// is ours); otherwise only numbers Sunwings has used are swapped, so a number for someone else
// quoted in an article stays as written.
const EVERY_NUMBER = /(?<![\w/.-])(?:\+?1[ .-]?)?(?:\([2-9]\d{2}\)[ .-]?|[2-9]\d{2}[.-])\d{3}[ .-]\d{4}(?![\w/-])/g;
const OUR_NUMBERS = /(?<![\w/.-])(?:\+?1[ .-]?)?(?:\(?437\)?[ .-]{0,2}320[ .-]?4797|\(?289\)?[ .-]{0,2}434[ .-]?2224|\(?647\)?[ .-]{0,2}526[ .-]?5132)(?![\w/-])/g;
const OUR_LINKS = /tel:\+?1?[ .-]?(?:\(?437\)?[ .-]{0,2}320[ .-]?4797|\(?289\)?[ .-]{0,2}434[ .-]?2224|\(?647\)?[ .-]{0,2}526[ .-]?5132)(?!\d)/g;
const EVERY_LINK = /tel:\+?1?[ .-]?\(?[2-9]\d{2}\)?[ .-]{0,2}\d{3}[ .-]?\d{4}(?!\d)/g;

export function followPhone(text, phone, { anyNumber = false } = {}) {
  if (typeof text !== 'string' || !phone) return text;
  const shown = String(phone).replace(/["\\<>\n]/g, '').trim();
  if (shown.replace(/\D/g, '').length < 10) return text;
  return text
    .replace(anyNumber ? EVERY_LINK : OUR_LINKS, () => telHref(shown))
    .replace(anyNumber ? EVERY_NUMBER : OUR_NUMBERS, () => shown);
}
