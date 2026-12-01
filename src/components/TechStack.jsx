import { useState } from 'react'
import { projects } from '../data/projects.js'
import { techStack } from '../data/techStack.js'
import AnimatedBackground from './animations/motion-primitives/AnimatedBackground.jsx'
import InView from './animations/motion-primitives/InView.jsx'
import Chip from './ui/Chip.jsx'
import SectionHeading from './ui/SectionHeading.jsx'

const ALL = 'all'
const filters = [{ id: ALL, name: 'All' }, ...projects.map(({ id, name }) => ({ id, name }))]

function getChipState(item, filter) {
  if (filter === ALL || !item.usedIn) return 'default'
  return item.usedIn.includes(filter) ? 'used' : 'unused'
}

function describeFilter(filter) {
  if (filter === ALL) return 'Showing all technologies.'

  const project = projects.find(({ id }) => id === filter)
  const names = techStack
    .flatMap(({ items }) => items)
    .filter(({ usedIn }) => usedIn?.includes(filter))
    .map(({ name }) => name)
  return `Used in ${project.name}: ${names.join(', ')}.`
}

export default function TechStack() {
  const [filter, setFilter] = useState(ALL)

  return (
    <section id="stack" aria-labelledby="stack-title">
      <InView>
        <SectionHeading id="stack-title" title="Tech stack">
          <div
            className="flex flex-wrap items-center gap-1"
            role="group"
            aria-label="Highlight by project"
          >
            <span className="mr-2 text-sm text-grey" aria-hidden="true">
              Used in
            </span>
            <AnimatedBackground activeId={filter} className="rounded-md bg-black">
              {filters.map(({ id, name }) => (
                <button
                  key={id}
                  type="button"
                  data-id={id}
                  className="min-h-9 items-center px-3 py-1.5 text-sm font-medium text-grey transition-colors duration-200 hover:text-black aria-pressed:text-white"
                  aria-pressed={filter === id}
                  onClick={() => setFilter(id)}
                >
                  {name}
                </button>
              ))}
            </AnimatedBackground>
          </div>
        </SectionHeading>

        <p className="sr-only" role="status">
          {describeFilter(filter)}
        </p>

        <div className="grid gap-x-column gap-y-8 border-t border-silver-200 pt-6 sm:grid-cols-2 lg:grid-cols-3">
          {techStack.map(({ category, items }) => (
            <div key={category}>
              <h3 className="mb-3 font-sans text-sm font-medium text-grey">{category}</h3>
              <ul className="flex flex-wrap gap-2">
                {items.map((item) => {
                  const Icon = item.icon
                  const state = getChipState(item, filter)
                  return (
                    <Chip
                      key={item.name}
                      state={state}
                      className={`group/chip transition duration-250 ease-smooth hover:-translate-y-0.5 ${state === 'default' ? 'hover:border-black hover:bg-black hover:text-white' : ''}`}
                    >
                      <Icon
                        className="shrink-0 transition-transform duration-350 ease-smooth group-hover/chip:scale-112"
                        size={18}
                        aria-hidden="true"
                      />
                      {item.name}
                    </Chip>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </InView>
    </section>
  )
}
