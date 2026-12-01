// Contact form rules, used by both the form and the server. The server always
// checks again, because anyone can skip the form and contact it directly.

export const LIMITS = { name: 80, email: 254, message: 4000 }
export const MIN_MESSAGE_LENGTH = 10

// Spam usually contains links, so names can't have any and messages only a few.
export const MAX_LINKS = 2
const LINK = /https?:\/\/(?:www\.)?|\bwww\./gi

// A hidden field that visitors never see. Bots often fill it in.
export const TRAP_FIELD = 'topic_ref'

// The bot check's result, and the name that links it to this form.
export const TOKEN_FIELD = 'turnstile_token'
export const TURNSTILE_ACTION = 'contact'

// Control characters could add extra lines to an email's subject. Direction
// marks can make text look different from what was typed.
const UNSAFE_IN_LINE = /[\p{Cc}\p{Zl}\p{Zp}‪-‮⁦-⁩]+/gu
const UNSAFE_IN_MESSAGE = /(?![\n\t])[\p{Cc}‪-‮⁦-⁩]/gu

// Allows one plain address, so no display names or lists of addresses.
const EMAIL = /^[^\s@<>()[\]\\,;:"\p{Cc}]+@[^\s@<>()[\]\\,;:"\p{Cc}]+\.[^\s@<>()[\]\\,;:".\p{Cc}]{2,}$/u

const asText = (value) => (typeof value === 'string' ? value : '')
const countLinks = (text) => text.match(LINK)?.length ?? 0

export function isEmail(value) {
  return value.length <= LIMITS.email && EMAIL.test(value)
}

/** Cleans the submitted values and returns an error for each invalid field. */
export function checkContact(input) {
  const values = {
    name: asText(input.name).replace(UNSAFE_IN_LINE, ' ').trim(),
    email: asText(input.email).trim(),
    message: asText(input.message)
      .replace(/\r\n?/g, '\n')
      .replace(UNSAFE_IN_MESSAGE, '')
      .trim(),
  }
  const errors = {}

  if (!values.name) {
    errors.name = 'Enter your name.'
  } else if (values.name.length > LIMITS.name) {
    errors.name = `Use ${LIMITS.name} characters or fewer.`
  } else if (countLinks(values.name) > 0) {
    errors.name = 'Enter your name without a link.'
  }

  if (!isEmail(values.email)) {
    errors.email = 'Enter an email address like name@example.com.'
  }

  if (values.message.length < MIN_MESSAGE_LENGTH) {
    errors.message = `Enter a message of at least ${MIN_MESSAGE_LENGTH} characters.`
  } else if (values.message.length > LIMITS.message) {
    errors.message = `Use ${LIMITS.message} characters or fewer.`
  } else if (countLinks(values.message) > MAX_LINKS) {
    errors.message = `Include ${MAX_LINKS} links or fewer.`
  }

  return { values, errors, isValid: Object.keys(errors).length === 0 }
}
