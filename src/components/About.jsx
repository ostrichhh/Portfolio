import { profile } from '../data/profile.js'
import InView from './animations/motion-primitives/InView.jsx'
import Portrait from './ui/Portrait.jsx'
import SectionHeading from './ui/SectionHeading.jsx'

export default function About() {
  return (
    <section id="about" className="md:max-lg:col-span-2" aria-labelledby="about-title">
      <InView>
        <SectionHeading id="about-title" title="About" />

        {/* On tablets, the text and interests sit side by side. */}
        <div className="gap-x-column md:max-lg:grid md:max-lg:grid-cols-2">
          <div className="flow-root text-grey">
            <Portrait className="float-right mt-1 mb-2 ml-4 w-22 text-black" />
            <p>{profile.about}</p>
          </div>

          <div>
            <h3 className="mt-7 mb-2 text-base font-bold md:max-lg:mt-0">
              What I'm interested in
            </h3>
            <ul>
              {profile.interests.map((interest) => (
                <li
                  key={interest}
                  className="border-b border-silver-200 py-2.5 text-sm font-medium"
                >
                  {interest}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </InView>
    </section>
  )
}
