import { Award } from 'lucide-react'
import { certifications, currentlyLearning } from '../data/certifications.js'
import InView from './animations/motion-primitives/InView.jsx'
import ArrowLink from './ui/ArrowLink.jsx'
import SectionHeading from './ui/SectionHeading.jsx'

export default function Certifications() {
  return (
    <section id="learning" aria-labelledby="learning-title">
      <InView>
        <SectionHeading id="learning-title" title="Certifications & learning" />

        <div className="grid gap-x-column gap-y-8 border-t border-silver-200 pt-6 md:grid-cols-3">
          <ul className="grid content-start gap-6 md:col-span-2">
            {certifications.map(({ title, issuer, date, credentialUrl }) => (
              <li key={title} className="flex gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-md border border-silver-200 bg-mist">
                  <Award size={22} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base leading-[1.35] font-bold">{title}</h3>
                  <p className="mt-1 text-sm text-grey">
                    {[issuer, date].filter(Boolean).join(', ')}
                  </p>
                  {credentialUrl && (
                    <ArrowLink href={credentialUrl}>View Credential</ArrowLink>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div>
            <h3 className="mb-2 font-sans text-sm font-medium text-grey">Currently learning</h3>
            <ul className="grid gap-1 text-sm font-medium">
              {currentlyLearning.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </div>
        </div>
      </InView>
    </section>
  )
}
