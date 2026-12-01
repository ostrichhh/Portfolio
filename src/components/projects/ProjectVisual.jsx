import AlalAIArt from './art/AlalAIArt.jsx'

// Illustrations for projects without a screenshot, by project id.
const ART = {
  alalai: AlalAIArt,
}

// Background designs. The patterns sit on ::before and are in index.css.
const SURFACES = {
  mist: 'bg-[radial-gradient(circle_at_100%_0%,var(--color-silver-300),var(--color-mist)_70%)] before:inset-0 before:pattern-dots',
  black:
    'bg-[radial-gradient(circle,#4a4d55,var(--color-black)_72%)] text-white before:-inset-[15%] before:pattern-rings group-hover/card:before:scale-108',
  silver:
    'bg-[linear-gradient(135deg,var(--color-white),var(--color-silver-300)_45%,#9c9fa8)] before:inset-0 before:pattern-lines',
}

const BASE =
  'relative isolate overflow-hidden border-b border-silver-200 before:absolute before:-z-1 before:transition-transform before:duration-800 before:ease-smooth'

// A tilted page behind the screenshot. Its shape follows the preview's height,
// so it doesn't stretch across wide cards.
const PAPER =
  'after:absolute after:inset-y-[8%] after:left-1/2 after:-z-1 after:aspect-3/2 after:max-w-[calc(100%-3rem)] after:-translate-x-1/2 after:-rotate-5 after:rounded-md after:bg-white after:shadow-[0_2px_10px_rgb(13_14_16/22%)] after:transition-transform after:duration-600 after:ease-smooth group-hover/card:after:-rotate-7'

const IMAGE = 'max-h-full min-w-0 rounded-md shadow-[0_10px_28px_rgb(13_14_16/30%)]'
const IMAGE_HOVER =
  'transition-transform duration-500 ease-smooth group-focus-within/card:scale-103 group-hover/card:scale-103'

/**
 * Shows a project's screenshot, its illustration, or its name, in that order.
 * `isLarge` gives the screenshot more room in the project details.
 */
export default function ProjectVisual({ project, isLarge = false }) {
  const { id, name, image, imageAlt, surface } = project
  const classes = `${BASE} ${SURFACES[surface]}`
  const Art = ART[id]

  if (!image && Art) {
    return (
      <div className={`${classes} h-70`} role="img" aria-label={`Illustration of ${name}`}>
        <Art />
      </div>
    )
  }

  const size = isLarge ? 'min-h-48 px-[clamp(1.25rem,6vw,3rem)] pt-17 pb-12' : 'h-70 p-5'
  const paper = surface === 'silver' ? PAPER : ''

  return (
    <div className={`${classes} ${size} ${paper} flex items-center justify-center`}>
      {image ? (
        <img
          className={`${IMAGE} ${isLarge ? 'w-full' : IMAGE_HOVER}`}
          src={image}
          alt={imageAlt}
        />
      ) : (
        <span className="font-display text-xl font-[750]" aria-hidden="true">
          {name}
        </span>
      )}
    </div>
  )
}
