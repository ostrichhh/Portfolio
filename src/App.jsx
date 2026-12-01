import { MotionConfig } from 'motion/react'
import About from './components/About.jsx'
import Certifications from './components/Certifications.jsx'
import Contact from './components/Contact.jsx'
import Experience from './components/Experience.jsx'
import Footer from './components/Footer.jsx'
import Hero from './components/Hero.jsx'
import Navbar from './components/Navbar.jsx'
import Projects from './components/Projects.jsx'
import TechStack from './components/TechStack.jsx'
import Container from './components/ui/Container.jsx'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <a
        className="fixed top-3 left-3 z-30 -translate-y-[200%] rounded-md bg-black px-4 py-2.5 text-white underline focus:translate-y-0"
        href="#main"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="outline-none" tabIndex={-1}>
        <Hero />
        <Container className="grid grid-cols-1 gap-section py-section">
          <TechStack />
          <Projects />
          <Certifications />
          {/* Phone: one column. Tablet: About spans two. Desktop: three. */}
          <div className="grid grid-cols-1 gap-section md:grid-cols-2 md:gap-x-column lg:grid-cols-3">
            <About />
            <Experience />
            <Contact />
          </div>
        </Container>
      </main>
      <Footer />
    </MotionConfig>
  )
}
