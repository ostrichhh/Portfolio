import { useEffect, useRef, useState } from 'react'
import { profile } from '../data/profile.js'
import CursorGrid from './animations/react-bits/CursorGrid.jsx'
import Magnet from './animations/react-bits/Magnet.jsx'
import VariableProximity from './animations/react-bits/VariableProximity.jsx'
import Button from './ui/Button.jsx'
import Container from './ui/Container.jsx'
import Portrait from './ui/Portrait.jsx'

// One wave runs through the headline on load. After that, it only reacts to
// the cursor.
const INTRO_WAVE_MS = 3400

export default function Hero() {
  const headlineRef = useRef(null)
  const [showIntroWave, setShowIntroWave] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setShowIntroWave(false), INTRO_WAVE_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section
      id="home"
      className="relative isolate overflow-clip"
      aria-labelledby="hero-title"
    >
      <div className="absolute inset-0 -z-1">
        <CursorGrid
          lightMode
          cellSize={56}
          color="#868992"
          gridColor="#868992"
          radius={120}
          gridOpacity={0.14}
          fillOpacity={0.1}
          maxOpacity={0.45}
          spotlight={0.3}
          edgeFade={0.28}
        />
      </div>

      <Container className="grid grid-cols-1 items-center gap-x-[clamp(1.5rem,4vw,4rem)] gap-y-8 pt-[clamp(3.5rem,8vw,6rem)] md:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <h1
            id="hero-title"
            ref={headlineRef}
            className="text-hero leading-[1.08] font-[720] tracking-[-0.035em] md:text-hero-beside"
          >
            {profile.headline.map((line) => (
              <span key={line} className="block">
                <VariableProximity
                  label={line}
                  containerRef={headlineRef}
                  fromFontVariationSettings="'wght' 720, 'wdth' 100"
                  toFontVariationSettings="'wght' 900, 'wdth' 112"
                  fromColor="#0d0e10"
                  toColor="#868992"
                  radius={130}
                  falloff="gaussian"
                  idleWave={showIntroWave}
                />
              </span>
            ))}
          </h1>

          <p className="mt-6 font-semibold text-balance">{profile.title}</p>
          <p className="mt-1.5 max-w-136 text-grey">{profile.intro}</p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Magnet padding={40} magnetStrength={5} maxOffset={8}>
              <Button href="#projects">View My Projects</Button>
            </Magnet>
            <Magnet padding={40} magnetStrength={5} maxOffset={8}>
              <Button href="#contact" variant="secondary">
                Contact Me
              </Button>
            </Magnet>
          </div>
        </div>

        <div className="row-start-1 grid justify-items-start gap-5 md:row-auto md:justify-items-center">
          <Portrait animated className="w-34 md:w-[clamp(11rem,21vw,15rem)]" />
          <p className="inline-flex items-center gap-2 rounded-md border border-silver-200 bg-mist px-3 py-1.5 text-note leading-[1.3] font-medium">
            <span
              className="size-2 shrink-0 animate-status-pulse rounded-full bg-black"
              aria-hidden="true"
            />
            {profile.status}
          </p>
        </div>
      </Container>
    </section>
  )
}
