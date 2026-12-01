import { useRef } from 'react'
import { Cpu, Languages, MessageSquareText } from 'lucide-react'
import AnimatedBeam from '../../animations/magic-ui/AnimatedBeam.jsx'
import DecryptedText from '../../animations/react-bits/DecryptedText.jsx'

const NODE =
  'relative inline-flex items-center gap-1.5 rounded-md border border-silver-300 bg-white px-2 py-1.75 text-2xs leading-[1.3] font-semibold'
// Icons are hidden when the card is too narrow to fit them.
const NODE_ICON = 'hidden @2xs:block'
const RESULT =
  'grid grid-cols-[3.875rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 px-3 py-2.75 text-xs leading-normal'

function Label({ children }) {
  return <span className="rounded bg-white px-1.75 font-semibold text-black">{children}</span>
}

/**
 * A message is translated by NLLB-200, then classified by Llama. Sentiment
 * analysis is shown separately because AlalAI runs it on client feedback.
 */
export default function AlalAIArt() {
  const flowRef = useRef(null)
  const messageRef = useRef(null)
  const translateRef = useRef(null)
  const modelRef = useRef(null)

  return (
    <div className="@container mx-auto flex h-full w-full max-w-108 flex-col gap-4 px-5 pt-5">
      <div ref={flowRef} className="relative flex justify-between">
        <AnimatedBeam containerRef={flowRef} fromRef={messageRef} toRef={translateRef} />
        <AnimatedBeam
          containerRef={flowRef}
          fromRef={translateRef}
          toRef={modelRef}
          delay={0.8}
        />
        <span ref={messageRef} className={NODE}>
          <MessageSquareText className={NODE_ICON} size={16} />
          Message
        </span>
        <span ref={translateRef} className={NODE}>
          <Languages className={NODE_ICON} size={16} />
          NLLB-200
        </span>
        <span ref={modelRef} className={NODE}>
          <Cpu className={NODE_ICON} size={16} />
          Llama
        </span>
      </div>

      <div className="flex-1 overflow-hidden rounded-t-md bg-black text-white">
        <div className="flex gap-1.25 border-b border-white/14 px-3 py-2.5">
          <span className="size-1.75 rounded-full bg-silver-500" />
          <span className="size-1.75 rounded-full bg-silver-500" />
          <span className="size-1.75 rounded-full bg-silver-500" />
        </div>
        <dl className={RESULT}>
          <dt className="text-silver-300">Tagalog</dt>
          <dd lang="tl">Kailan po darating ang pensiyon ko?</dd>
          <dt className="text-silver-300">English</dt>
          <dd>
            <DecryptedText
              text="When will my pension arrive?"
              animateOn="view"
              sequential
              speed={45}
              useOriginalCharsOnly
            />
          </dd>
          <dt className="text-silver-300">Result</dt>
          <dd className="flex flex-wrap gap-1.5">
            <Label>Inquiry</Label>
            <Label>Low urgency</Label>
          </dd>
        </dl>
        <dl className={`${RESULT} border-t border-white/14`}>
          <dt className="text-silver-300">Feedback</dt>
          <dd lang="tl">Salamat po sa tulong ninyo.</dd>
          <dt className="text-silver-300">Sentiment</dt>
          <dd className="flex flex-wrap gap-1.5">
            <Label>Positive</Label>
          </dd>
        </dl>
      </div>
    </div>
  )
}
