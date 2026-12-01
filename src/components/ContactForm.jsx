import { useRef, useState } from 'react'
import {
  LIMITS,
  TOKEN_FIELD,
  TRAP_FIELD,
  checkContact,
} from '../../shared/contactRules.js'
import Button from './ui/Button.jsx'
import Turnstile from './ui/Turnstile.jsx'

const EMPTY_FORM = { name: '', email: '', message: '', [TRAP_FIELD]: '' }

// Longer than the function's own limit in vercel.json.
const REQUEST_TIMEOUT_MS = 25_000

// This key is meant to be public. If it's empty, the bot check doesn't load,
// and the live site won't send messages.
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() ?? ''

const FIELDS = [
  { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'message', label: 'Message', multiline: true },
]

const SENT = 'Your message was sent. Thanks for reaching out.'
const FAILED =
  "We couldn't confirm that your message was sent. It's still in the form, so you can try again."
const NOT_READY =
  "Your message wasn't sent because this form isn't set up yet. It's still in the form."

const CHECK_RUNNING = 'A quick security check is still running. Try again in a moment.'
const CHECK_FAILED =
  "Your message wasn't sent because the security check didn't pass. It's still in the form, so you can try again."
const CHECK_UNAVAILABLE =
  "Your message wasn't sent because the security check isn't available right now. Please try again later."
const CHECK_ERROR =
  "The security check couldn't finish. Check your connection, pause any ad blocker for this site, then close this window and open it again. Your message will still be here."

function getWaitMessage(response) {
  const seconds = Number(response.headers.get('Retry-After')) || 60
  const isLong = seconds > 2 * 60 * 60
  const amount = Math.ceil(seconds / (isLong ? 60 * 60 : 60))
  const unit = `${isLong ? 'hour' : 'minute'}${amount === 1 ? '' : 's'}`
  return `Your message wasn't sent because the message limit was reached. Try again in ${amount} ${unit}.`
}

/** Sends the message. Only a confirmed `{ ok: true }` counts as sent. */
async function sendMessage(values) {
  const response = await fetch('/api/contact', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  const result = await response.json()

  if (response.ok && result.ok === true) return { isSent: true, status: SENT }
  if (response.status === 422 && result.fields) return { errors: result.fields, status: '' }
  if (response.status === 429) return { status: getWaitMessage(response) }
  if (result.error === 'not_configured') return { status: NOT_READY }
  if (result.error === 'bot_check_unavailable') return { status: CHECK_UNAVAILABLE }
  if (result.error === 'bot_check_failed') {
    return { status: SITE_KEY ? CHECK_FAILED : NOT_READY }
  }
  return { status: FAILED }
}

/**
 * The bot check only runs while `isOpen` is true. `firstFieldRef` lets the
 * email window focus the first field when it opens.
 */
export default function ContactForm({ isOpen, firstFieldRef }) {
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [isSending, setIsSending] = useState(false)

  // Each bot check result works once. Changing `checkId` starts a new check.
  const [token, setToken] = useState('')
  const [checkId, setCheckId] = useState(0)
  const [hasCheckError, setHasCheckError] = useState(false)

  // Locks right away. State only updates after React renders again, so quick
  // repeat clicks could otherwise send the message more than once.
  const isLocked = useRef(false)

  const handleChange = ({ target: { name, value } }) => {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setStatus('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isLocked.current) return

    const form = event.currentTarget
    const check = checkContact(values)
    setErrors(check.errors)
    setStatus('')

    if (!check.isValid) {
      const firstInvalid = FIELDS.find(({ name }) => check.errors[name])
      form.elements.namedItem(firstInvalid.name).focus()
      return
    }
    if (SITE_KEY && !token) {
      setStatus(hasCheckError ? CHECK_ERROR : CHECK_RUNNING)
      return
    }

    isLocked.current = true
    setIsSending(true)
    try {
      const result = await sendMessage({
        ...check.values,
        [TRAP_FIELD]: values[TRAP_FIELD],
        [TOKEN_FIELD]: token,
      })
      if (result.isSent) setValues(EMPTY_FORM)
      setErrors(result.errors ?? {})
      setStatus(result.status)
    } catch {
      // No connection, a timeout, or a reply that wasn't JSON.
      setStatus(FAILED)
    } finally {
      setToken('')
      setCheckId((id) => id + 1)
      isLocked.current = false
      setIsSending(false)
    }
  }

  return (
    <form
      className="relative mt-6 grid gap-3.5"
      onSubmit={handleSubmit}
      noValidate
    >
      {FIELDS.map(({ name, label, multiline, ...inputProps }, index) => {
        const id = `contact-${name}`
        const errorId = `${id}-error`
        const Input = multiline ? 'textarea' : 'input'

        return (
          <div key={name} className="grid gap-1.5">
            <label className="text-sm font-semibold" htmlFor={id}>
              {label}
            </label>
            <Input
              {...inputProps}
              ref={index === 0 ? firstFieldRef : undefined}
              id={id}
              name={name}
              className={`w-full rounded-md border border-silver-500 bg-white px-3 py-2.25 transition-colors duration-200 hover:border-black focus-visible:border-black focus-visible:outline-offset-0 aria-invalid:border-2 aria-invalid:border-black ${multiline ? 'min-h-26 resize-y' : 'min-h-11'}`}
              value={values[name]}
              onChange={handleChange}
              maxLength={LIMITS[name]}
              readOnly={isSending}
              required
              aria-invalid={Boolean(errors[name])}
              aria-describedby={errors[name] ? errorId : undefined}
            />
            {errors[name] && (
              <p id={errorId} className="text-sm font-semibold">
                {errors[name]}
              </p>
            )}
          </div>
        )
      })}

      {/* A trap for bots. Visitors can't see it or tab to it. It's moved off
          screen because some bots skip fields with display: none. */}
      <div className="absolute -left-[999rem]" aria-hidden="true">
        <label htmlFor="contact-trap">Leave this empty</label>
        <input
          id="contact-trap"
          name={TRAP_FIELD}
          value={values[TRAP_FIELD]}
          onChange={handleChange}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {SITE_KEY && isOpen && (
        <Turnstile
          key={checkId}
          siteKey={SITE_KEY}
          onToken={(newToken) => {
            setToken(newToken)
            if (newToken) {
              setHasCheckError(false)
              // Clears messages that only asked the visitor to wait.
              setStatus((current) =>
                [CHECK_RUNNING, CHECK_ERROR].includes(current) ? '' : current,
              )
            }
          }}
          onError={() => {
            setToken('')
            setHasCheckError(true)
          }}
        />
      )}

      {/* Above the button, so it's easy to see on small screens. */}
      <p className={status ? 'text-sm font-semibold' : 'sr-only'} role="status">
        {status}
      </p>

      {/* aria-disabled keeps keyboard focus on the button while sending. */}
      <Button type="submit" className="w-full" aria-disabled={isSending}>
        {isSending ? 'Sending…' : 'Send Message'}
      </Button>

      <p className="text-note leading-normal text-grey">
        Your name, email, and message are sent to me by email through Resend.
        {SITE_KEY && ' Cloudflare Turnstile checks for bots.'}
      </p>
    </form>
  )
}
