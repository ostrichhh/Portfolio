import { useRef } from 'react'
import ContactForm from './ContactForm.jsx'
import Modal from './ui/Modal.jsx'

export default function EmailDialog({ isOpen, onClose }) {
  const firstFieldRef = useRef(null)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="email-dialog-title"
      closeLabel="Close email form"
      initialFocusRef={firstFieldRef}
      className="w-[min(30rem,calc(100vw-2rem))]"
    >
      <div className="p-[clamp(1.25rem,4vw,2rem)]">
        <h2
          id="email-dialog-title"
          className="pr-14 text-xl font-[750] tracking-[-0.02em]"
        >
          Send me an email
        </h2>
        <p className="mt-2 pr-14 text-sm text-grey">
          Fill in the form to send a message to my inbox.
        </p>

        {/* Always on the page, so closing the window keeps what was typed. */}
        <ContactForm isOpen={isOpen} firstFieldRef={firstFieldRef} />
      </div>
    </Modal>
  )
}
