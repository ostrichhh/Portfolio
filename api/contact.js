// Vercel runs this file as a server function at /api/contact.

import { createContactHandler } from '../server/contact.js'

// The bot check is always required here.
const handleContact = createContactHandler(process.env, { requireBotCheck: true })

export function POST(request) {
  // Vercel sets this header to the visitor's IP address.
  const visitor = request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim()
  return handleContact(request, visitor)
}
