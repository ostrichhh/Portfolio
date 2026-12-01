import { Suspense, lazy } from 'react'
import { profile } from '../../data/profile.js'

function Initials() {
  return (
    <span className="font-display text-[28cqi] leading-none font-[850] tracking-[-0.04em]">
      {profile.initials}
    </span>
  )
}

// Loaded only when the liquid-silver initials are shown. If the file can't be
// downloaded, the plain initials are used instead.
const MetallicPaint = lazy(() =>
  import('../animations/react-bits/MetallicPaint.jsx').catch(() => ({ default: Initials })),
)

let webglSupport

function supportsWebGL() {
  if (webglSupport === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2')
    webglSupport = Boolean(gl)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return webglSupport
}

/** Shows your photo if one is set in profile.js, and your initials if not. */
export default function Portrait({ animated = false, className = '' }) {
  const classes = `@container grid aspect-square place-items-center overflow-hidden rounded-full border border-silver-200 bg-silver-100 ${className}`

  if (profile.photo) {
    return (
      <div className={classes}>
        <img className="size-full object-cover" src={profile.photo} alt={profile.name} />
      </div>
    )
  }

  return (
    <div className={classes} aria-hidden="true">
      {animated && supportsWebGL() ? (
        <Suspense fallback={<Initials />}>
          {/* The effect adds slight color tints. Grayscale keeps it pure silver. */}
          <MetallicPaint
            className="grayscale"
            text={profile.initials}
            fontFamily="'Archivo Variable', Arial, sans-serif"
            fontWeight={900}
            scale={0.9}
            density={2.4}
            dispersion={0}
            speed={0.6}
            lightMode
          />
        </Suspense>
      ) : (
        <Initials />
      )}
    </div>
  )
}
