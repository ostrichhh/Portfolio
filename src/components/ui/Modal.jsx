import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

const isBackdrop = (event) => event.target === event.currentTarget

/**
 * A pop-up window. The native <dialog> keeps focus inside, closes with Escape,
 * and returns focus to the button that opened it. Set its width with className.
 */
export default function Modal({
  isOpen,
  onClose,
  labelledBy,
  closeLabel,
  initialFocusRef,
  className = '',
  children,
}) {
  const dialogRef = useRef(null)
  const pressedBackdrop = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (isOpen && !dialog.open) {
      dialog.showModal()
      initialFocusRef?.current?.focus()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen, initialFocusRef])

  // The press must also start on the backdrop. Otherwise, selecting text and
  // letting go outside the window would close it.
  const handlePointerDown = (event) => {
    pressedBackdrop.current = isBackdrop(event)
  }
  const handleClick = (event) => {
    if (pressedBackdrop.current && isBackdrop(event)) dialogRef.current.close()
  }

  return (
    <dialog
      ref={dialogRef}
      className={`m-auto max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-[10px] border border-silver-200 bg-white text-black backdrop:bg-black/55 open:animate-dialog-in ${className}`}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      <button
        type="button"
        className="sticky top-3 z-2 mt-3 mr-3 -mb-14 ml-auto grid size-11 place-items-center rounded-full border border-silver-300 bg-white transition-colors duration-200 hover:border-black"
        aria-label={closeLabel}
        onClick={() => dialogRef.current.close()}
      >
        <X size={20} aria-hidden="true" />
      </button>
      {children}
    </dialog>
  )
}
