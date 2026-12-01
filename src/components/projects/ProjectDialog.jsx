import { ArrowUpRight } from 'lucide-react'
import Button from '../ui/Button.jsx'
import Chip from '../ui/Chip.jsx'
import Modal from '../ui/Modal.jsx'
import ProjectVisual from './ProjectVisual.jsx'

function Subheading({ children }) {
  return <h3 className="mt-7 mb-3 text-base font-bold">{children}</h3>
}

export default function ProjectDialog({ project, onClose }) {
  return (
    <Modal
      isOpen={Boolean(project)}
      onClose={onClose}
      labelledBy="project-dialog-title"
      closeLabel="Close project details"
      className="w-[min(42rem,calc(100vw-2rem))]"
    >
      {project && (
        <article>
          <ProjectVisual project={project} isLarge />

          <div className="p-[clamp(1.25rem,4vw,2rem)]">
            <h2
              id="project-dialog-title"
              className="text-xl font-[750] tracking-[-0.02em]"
            >
              {project.fullName}
            </h2>
            <p className="mt-3 text-grey">{project.description}</p>

            <Subheading>Highlights</Subheading>
            <ul className="grid list-disc gap-2 pl-4.5 marker:text-silver-500">
              {project.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>

            <Subheading>Technologies used</Subheading>
            <ul className="flex flex-wrap gap-2">
              {project.technologies.map((technology) => (
                <Chip key={technology}>{technology}</Chip>
              ))}
            </ul>

            {(project.liveUrl || project.sourceUrl) && (
              <div className="mt-7 flex flex-wrap gap-2">
                {project.liveUrl && (
                  <Button href={project.liveUrl} target="_blank" rel="noreferrer">
                    Open Live Site
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Button>
                )}
                {project.sourceUrl && (
                  <Button
                    href={project.sourceUrl}
                    variant="secondary"
                    target="_blank"
                    rel="noreferrer"
                  >
                    View Source
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Button>
                )}
              </div>
            )}
          </div>
        </article>
      )}
    </Modal>
  )
}
