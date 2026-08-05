export const CONTACT_FIELD_LIMITS = {
  email: 254,
  message: 5000,
  name: 100
} as const;

export interface ContactFormData {
  email: string;
  message: string;
  name: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readField(data: Record<string, unknown>, field: keyof ContactFormData): string {
  const value = data[field];
  return typeof value === 'string' ? value.trim() : '';
}

export function validateContactForm(input: unknown): ContactFormData {
  const data = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
  const name = readField(data, 'name').replace(/\s+/g, ' ');
  const email = readField(data, 'email').toLowerCase();
  const message = readField(data, 'message');

  if (!name) throw new Error('Name is required.');
  if (name.length > CONTACT_FIELD_LIMITS.name) {
    throw new Error(`Name must be ${CONTACT_FIELD_LIMITS.name} characters or fewer.`);
  }
  if (!email || !EMAIL_PATTERN.test(email)) throw new Error('Enter a valid email address.');
  if (email.length > CONTACT_FIELD_LIMITS.email) {
    throw new Error(`Email must be ${CONTACT_FIELD_LIMITS.email} characters or fewer.`);
  }
  if (!message) throw new Error('Message is required.');
  if (message.length > CONTACT_FIELD_LIMITS.message) {
    throw new Error(`Message must be ${CONTACT_FIELD_LIMITS.message} characters or fewer.`);
  }

  return { email, message, name };
}
