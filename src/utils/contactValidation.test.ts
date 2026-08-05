import { describe, expect, it } from 'vitest';

import { CONTACT_FIELD_LIMITS, validateContactForm } from './contactValidation';

describe('validateContactForm', () => {
  it('normalizes valid values', () => {
    expect(
      validateContactForm({
        email: '  JOSH@EXAMPLE.COM ',
        message: '  A message with intentional spacing.  ',
        name: '  Joshua   Levine  '
      })
    ).toEqual({
      email: 'josh@example.com',
      message: 'A message with intentional spacing.',
      name: 'Joshua Levine'
    });
  });

  it.each([
    [{ email: 'josh@example.com', message: 'Hello', name: '' }, 'Name is required.'],
    [{ email: '', message: 'Hello', name: 'Joshua' }, 'Enter a valid email address.'],
    [{ email: 'josh@example.com', message: '', name: 'Joshua' }, 'Message is required.'],
    [{ email: 'not-an-email', message: 'Hello', name: 'Joshua' }, 'Enter a valid email address.']
  ])('rejects invalid input', (input, message) => {
    expect(() => validateContactForm(input)).toThrow(message);
  });

  it('enforces every maximum length', () => {
    expect(() =>
      validateContactForm({
        email: 'josh@example.com',
        message: 'Hello',
        name: 'x'.repeat(CONTACT_FIELD_LIMITS.name + 1)
      })
    ).toThrow(`Name must be ${CONTACT_FIELD_LIMITS.name} characters or fewer.`);

    expect(() =>
      validateContactForm({
        email: `${'x'.repeat(CONTACT_FIELD_LIMITS.email)}@example.com`,
        message: 'Hello',
        name: 'Joshua'
      })
    ).toThrow(`Email must be ${CONTACT_FIELD_LIMITS.email} characters or fewer.`);

    expect(() =>
      validateContactForm({
        email: 'josh@example.com',
        message: 'x'.repeat(CONTACT_FIELD_LIMITS.message + 1),
        name: 'Joshua'
      })
    ).toThrow(`Message must be ${CONTACT_FIELD_LIMITS.message} characters or fewer.`);
  });
});
