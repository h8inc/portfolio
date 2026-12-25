const ADDRESS = 'hello@naskoterziev.com';
const SUBJECT = 'Website enquiry';

/** Opens an email with the subject filled in. Every subject starts the same way, so one inbox filter catches them all. */
export function emailUrl(topic?: string) {
  return `mailto:${ADDRESS}?subject=${encodeURIComponent(topic ? `${SUBJECT}: ${topic}` : SUBJECT)}`;
}

export const EMAIL_URL = emailUrl();
