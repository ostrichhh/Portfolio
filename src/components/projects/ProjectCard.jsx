import SpotlightCard from '../animations/react-bits/SpotlightCard.jsx'
import ArrowLink from '../ui/ArrowLink.jsx'
import ProjectVisual from './ProjectVisual.jsx'

const CARD_STYLE = {
  '--spotlight-card-border': 'var(--color-silver-200)',
  '--spotlight-card-shadow': 'none',
}

export default function ProjectCard({ project, onView }) {
  const { name, tagline, summary, technologies, sourceUrl } = project

  return (
    <SpotlightCard
      className="group/card flex h-full flex-col rounded-[10px]"
      style={CARD_STYLE}
      theme="light"
      spotlightColor="#868992"
      spotlightSize={280}
      intensity={0.5}
      borderGlow={1}
    >
      <ProjectVisual project={project} />

      <div className="flex flex-1 flex-col px-5 pt-5 pb-3">
        <h3 className="text-lg font-[750] tracking-[-0.01em]">{name}</h3>
        <p className="mt-0.5 text-sm font-medium">{tagline}</p>
        <p className="mt-3 text-sm text-grey">{summary}</p>

        <ul className="mt-4 mb-3 flex flex-wrap gap-1.5" aria-label="Technologies used">
          {technologies.map((technology) => (
            <li
              key={technology}
              className="rounded bg-silver-100 px-2 py-0.75 text-xs font-medium"
            >
              {technology}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap gap-x-5">
          <ArrowLink aria-label={`View Project: ${name}`} onClick={onView}>
            View Project
          </ArrowLink>
          {sourceUrl && (
            <ArrowLink
              className="text-grey hover:text-black"
              href={sourceUrl}
              aria-label={`View Source: ${name}`}
            >
              View Source
            </ArrowLink>
          )}
        </div>
      </div>
    </SpotlightCard>
  )
}
