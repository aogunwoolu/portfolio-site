import React, { useState, useEffect } from 'react'
import Modal from 'react-modal'
import { FaTimes } from 'react-icons/fa'

Modal.setAppElement('#___gatsby')

export default function ContactFormModal({ isOpen, setIsOpen, origin }) {
  const [name,    setName]    = useState('')
  const [email,   setEmail]   = useState('')
  const [message, setMessage] = useState('')

  // Reset on open
  useEffect(() => {
    if (isOpen) { setName(''); setEmail(''); setMessage('') }
  }, [isOpen])

  const handleSubmit = e => {
    e.preventDefault()
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`)
    const body    = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)
    window.location.href = `mailto:a.ogunwoolu@outlook.com?subject=${subject}&body=${body}`
    setIsOpen(false)
  }

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={() => setIsOpen(false)}
      contentLabel="Get in touch"
      closeTimeoutMS={200}
      overlayClassName="modal-overlay"
      className="modal"
      style={{
        // Grows out of the button that opened it
        content: origin
          ? { transformOrigin: `calc(50% + ${origin.x}px) calc(50% + ${origin.y}px)` }
          : {},
      }}
    >
      <div className="flex justify-between items-center mb-7">
        <h2 className="text-2xl font-extrabold text-white">Get In Touch</h2>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="icon-link"
          aria-label="Close"
        >
          <FaTimes size={18} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="contact-name" className="field-label">Name</label>
            <input
              id="contact-name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="field-label">Email</label>
            <input
              id="contact-email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="field"
            />
          </div>
        </div>

        <div>
          <label htmlFor="contact-message" className="field-label">Message</label>
          <textarea
            id="contact-message"
            required
            rows={5}
            value={message}
            onChange={e => setMessage(e.target.value)}
            className="field"
          />
        </div>

        <button type="submit" className="button">Send message</button>
      </form>
    </Modal>
  )
}
