import { profile } from '../data/profile.js'
import Container from './ui/Container.jsx'
import SocialLinks from './ui/SocialLinks.jsx'

export default function Footer() {
  return (
    <footer className="border-t border-silver-200 text-sm">
      <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <p className="text-grey">{profile.closing}</p>
        <SocialLinks only={['github', 'linkedin']} />
      </Container>
    </footer>
  )
}
