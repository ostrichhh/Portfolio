import { useRef } from 'react'
import { motion, useScroll } from 'motion/react'
import { experience } from '../data/experience.js'
import InView from './animations/motion-primitives/InView.jsx'
import SectionHeading from './ui/SectionHeading.jsx'

export default function Experience() {
  const timelineRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 0.85', 'end 0.95'],
  })

  return (
    <section id="experience" aria-labelledby="experience-title">
      <InView delay={0.08}>
        <SectionHeading id="experience-title" title="Experience in AI & development" />

        <div ref={timelineRef} className="relative">
          {/* The black line fills in as the visitor scrolls. */}
          <span
            className="absolute top-2 bottom-0 left-[4.5px] w-px bg-silver-300"
            aria-hidden="true"
          >
            <motion.span
              className="block h-full origin-top bg-black"
              style={{ scaleY: scrollYProgress }}
            />
          </span>

          <ul className="grid gap-5.5">
            {experience.map(({ title, context, detail }) => (
              <li
                key={title}
                className="relative pl-7 before:absolute before:top-1.5 before:left-0 before:size-2.5 before:rounded-[3px] before:border-2 before:border-black before:bg-white before:transition-colors before:duration-200 hover:before:bg-black"
              >
                <h3 className="text-base leading-[1.35] font-bold">{title}</h3>
                <p className="text-xs font-semibold">{context}</p>
                <p className="mt-0.5 text-sm text-grey">{detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </InView>
    </section>
  )
}
