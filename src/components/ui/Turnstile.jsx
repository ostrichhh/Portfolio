import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { TURNSTILE_ACTION } from '../../../shared/contactRules.js'

// Cloudflare says to load this exact address and not to host a copy.
const SCRIPT_URL =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

// The narrowest space that fits Turnstile's full-width style.
const MIN_FULL_WIDTH = 300

let scriptPromise

/** Loads the script once. If that fails, the next try loads it again. */
function loadTurnstile() {
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const fail = () => {
      script.remove()
      scriptPromise = undefined
      reject(new Error('Turnstile could not load'))
    }

    script.src = SCRIPT_URL
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : fail())
    script.onerror = fail
    document.head.append(script)
  })
  return scriptPromise
}

/**
 * Cloudflare's bot check. It's only visible if the visitor needs to do
 * something. `onToken` receives the result, or '' when it expires. Each result
 * works once, so change this component's `key` to start a new check.
 */
export default function Turnstile({ siteKey, onToken, onError }) {
  const containerRef = useRef(null)
  const [isVisible, setIsVisible] = useState(false)
  const handleToken = useEffectEvent(onToken)
  const handleError = useEffectEvent(onError)

  useEffect(() => {
    const container = containerRef.current
    let isActive = true
    let removeWidget

    const showError = () => {
      if (isActive) handleError()
    }

    loadTurnstile()
      .then((turnstile) => {
        if (!isActive) return
        const widgetId = turnstile.render(container, {
          sitekey: siteKey,
          action: TURNSTILE_ACTION,
          appearance: 'interaction-only',
          theme: 'light',
          size: container.clientWidth < MIN_FULL_WIDTH ? 'compact' : 'flexible',
          'response-field': false,
          callback: (token) => handleToken(token),
          'expired-callback': () => handleToken(''),
          'timeout-callback': () => handleToken(''),
          'error-callback': showError,
          'unsupported-callback': showError,
          'before-interactive-callback': () => setIsVisible(true),
        })
        removeWidget = () => turnstile.remove(widgetId)
      })
      .catch(showError)

    return () => {
      isActive = false
      removeWidget?.()
    }
  }, [siteKey])

  // The negative margin removes the form's gap while the check is hidden.
  return <div ref={containerRef} className={isVisible ? '' : '-mb-3.5'} />
}
