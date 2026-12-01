// Runs the contact function with `npm run dev` and `npm run preview`. Vercel
// uses api/contact.js instead. Both use the same code in contact.js.

import { Readable } from 'node:stream'
import { loadEnv } from 'vite'
import { createContactHandler } from './contact.js'
import { checkPublicSettings, readSettings } from './settings.js'

const PASSED_HEADERS = ['content-length', 'content-type', 'host', 'origin', 'sec-fetch-site']

function toWebRequest(req) {
  const headers = new Headers()
  for (const name of PASSED_HEADERS) {
    if (req.headers[name]) headers.set(name, req.headers[name])
  }

  const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
  return new Request(new URL(req.originalUrl, 'http://localhost'), {
    method: req.method,
    headers,
    ...(hasBody && { body: Readable.toWeb(req), duplex: 'half' }),
  })
}

/** Shows any missing live settings in Vercel's build log, without their values. */
function warnAboutLiveSettings(env) {
  const { problems, hasSharedLimits } = readSettings(env, { requireBotCheck: true })
  if (!env.VITE_TURNSTILE_SITE_KEY?.trim()) problems.push('VITE_TURNSTILE_SITE_KEY')

  if (problems.length > 0) {
    console.warn(`The contact form won't send. Check these settings: ${problems.join(', ')}.`)
  }
  if (!hasSharedLimits) {
    console.warn('Shared message limits are off. Add Upstash Redis to turn them on.')
  }
}

export default function contactPlugin() {
  let handleContact

  const addRoute = (server) => {
    server.middlewares.use('/api/contact', async (req, res, next) => {
      try {
        const response = await handleContact(toWebRequest(req), req.socket.remoteAddress)
        res.writeHead(response.status, Object.fromEntries(response.headers))
        res.end(await response.text())
      } catch (error) {
        next(error)
      }
    })
  }

  return {
    name: 'contact-api',
    configResolved(config) {
      // The empty prefix also loads private variables. They stay in this
      // server code and are never added to the website's files.
      const env = loadEnv(config.mode, config.envDir || config.root, '')
      checkPublicSettings(env)

      // On your computer, the form works before Turnstile is set up. If
      // Turnstile has a secret key, the check still runs. The live site always
      // requires it.
      handleContact = createContactHandler(env, { requireBotCheck: false })

      if (process.env.VERCEL_ENV === 'production') warnAboutLiveSettings(env)
    },
    configureServer: addRoute,
    configurePreviewServer: addRoute,
  }
}
