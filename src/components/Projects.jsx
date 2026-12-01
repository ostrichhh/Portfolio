import { useState } from 'react'
import { projects } from '../data/projects.js'
import InView from './animations/motion-primitives/InView.jsx'
import ProjectCard from './projects/ProjectCard.jsx'
import ProjectDialog from './projects/ProjectDialog.jsx'
import SectionHeading from './ui/SectionHeading.jsx'

const illustrated = projects.filter(({ image }) => !image).map(({ name }) => name)

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState(null)

  return (
    <section id="projects" aria-labelledby="projects-title">
      <SectionHeading id="projects-title" title="Featured projects">
        {illustrated.length > 0 && (
          <p className="text-sm text-grey">
            Illustrated with sample data: {illustrated.join(', ')}
          </p>
        )}
      </SectionHeading>

      {/* On tablets, a leftover last card spans both columns. */}
      <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-[clamp(1rem,2vw,1.5rem)] lg:grid-cols-3">
        {projects.map((project, index) => (
          <li key={project.id} className="md:max-lg:last:odd:col-span-2">
            <InView className="h-full" delay={index * 0.08}>
              <ProjectCard project={project} onView={() => setSelectedProject(project)} />
            </InView>
          </li>
        ))}
      </ul>

      <ProjectDialog project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  )
}
