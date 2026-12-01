import { useState } from 'react'
import { Mail } from 'lucide-react'
import { profile } from '../data/profile.js'
import InView from './animations/motion-primitives/InView.jsx'
import Magnet from './animations/react-bits/Magnet.jsx'
import EmailDialog from './EmailDialog.jsx'
import Button from './ui/Button.jsx'
import SectionHeading from './ui/SectionHeading.jsx'
import SocialLinks from './ui/SocialLinks.jsx'

export default function Contact() {
  const { heading, invitation } = profile.contact
  const [isEmailOpen, setIsEmailOpen] = useState(false)

  return (
    <section id="contact" aria-labelledby="contact-title">
      <InView delay={0.16}>
        <SectionHeading id="contact-title" title="Contact" />

        <p className="font-display text-xl leading-[1.15] font-[720] tracking-[-0.025em] text-balance">
          {heading}
        </p>
        <p className="mt-3 mb-5 text-sm text-grey">{invitation}</p>

        <Magnet
          wrapperClassName="mb-2 w-full"
          padding={30}
          magnetStrength={10}
          maxOffset={6}
        >
          <Button
            className="w-full"
            aria-haspopup="dialog"
            onClick={() => setIsEmailOpen(true)}
          >
            <Mail size={17} aria-hidden="true" />
            Email Me
          </Button>
        </Magnet>

        <SocialLinks showLabels />
      </InView>

      <EmailDialog isOpen={isEmailOpen} onClose={() => setIsEmailOpen(false)} />
    </section>
  )
}
