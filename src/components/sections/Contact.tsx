import { FormEvent, useState } from 'react'

import { Picture } from 'components/Picture'
import { trackEvent } from 'components/analytics'
import { ButtonLargeSecondary } from 'components/ui/styles'
import { CONTACT_FORM_ENDPOINT } from 'components/ui/links'
import { SIZES, contactBg } from 'images'
import { attribution } from 'utils/attribution'

const fieldClass = 'mt-2 block w-full border border-gray-300 p-2'

/** Formats North American digits as 123-456-7890 while typing. */
const formatPhone = (raw: string) => {
  const digits = raw.replace(/\D/g, '').slice(0, 10)
  const [, area, prefix, line] =
    digits.match(/^(\d{0,3})(\d{0,3})(\d{0,4})$/) ?? []

  if (line) return `${area}-${prefix}-${line}`
  if (prefix) return `${area}-${prefix}`
  return area ?? ''
}

export const Contact = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [question, setQuestion] = useState('')
  const [message, setMessage] = useState('')
  // Honeypot. Nobody can see or reach this field, so a value means a bot.
  const [gotcha, setGotcha] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    event.stopPropagation()

    // The visitor's source rides along so the enquiry email shows where it
    // came from. Spread first: a form field can never be overwritten by it.
    // `_gotcha` is formcarry's honeypot field: it accepts the request but
    // discards the submission when the field has a value.
    const formData = {
      ...attribution,
      name,
      email,
      phone,
      question,
      message,
      _gotcha: gotcha
    }
    // An attempt, not a lead — this fires whether or not delivery succeeds.
    trackEvent('form_submit_attempt')

    try {
      setError('')
      setIsLoading(true)

      const response = await fetch(CONTACT_FORM_ENDPOINT, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (data.code === 200) {
        setIsSuccess(true)
        // GA4's recommended event for a captured enquiry. Only sent once the
        // form service has accepted the submission, so it counts real leads —
        // and not for a tripped honeypot, which is accepted but never delivered.
        if (!gotcha) trackEvent('generate_lead')
      } else {
        setError(data.message ?? 'Something went wrong. Please try again.')
      }
    } catch {
      // The request never got an answer (offline, blocked, service down), or
      // the answer was not JSON. The browser's own wording for that is
      // "Failed to fetch" or "Load failed", which tells a visitor nothing.
      setError(
        'Your message did not send. Check your connection and try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  // The heading is pulled up out of the section with a negative margin, so the
  // anchor needs an offset at every width — not only from `md`, where the fixed
  // header bar appears. On small screens it also has to clear the menu button
  // pinned to the top-right corner.
  return (
    <section id="contact" className="flex scroll-mt-28 md:scroll-mt-32">
      <div className="relative hidden flex-1 md:flex">
        <Picture
          picture={contactBg}
          alt=""
          aria-hidden="true"
          sizes={SIZES.contact}
          className="absolute inset-0 size-full object-cover object-center"
        />
      </div>
      <div className="flex flex-[2] flex-col items-center p-4 leading-loose tracking-wide sm:p-12">
        <h2 className="sans-serif -mt-16 mb-6 inline w-full border border-gray-800 bg-white px-8 py-4 text-center font-thin uppercase tracking-wider sm:w-auto sm:px-12 sm:text-xl lg:-mt-24 lg:px-24 lg:py-8 lg:text-2xl">
          Start Your Spacelift
        </h2>

        {isSuccess ? (
          <div className="my-36 max-w-xl text-center">
            <h3 className="mb-8 text-xl">Thanks for getting in touch!</h3>
            <p>
              We&apos;ll get back to you within a few business days to discuss
              your Spacelift project.
              <br />
              <br />
              Your info:
              <br />
              <br />
              {name}
              <br />
              {email} / {phone}
              <br />
              <strong>Question:</strong> {question}
              <br />
              <strong>Message:</strong> {message}
            </p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="w-full sm:max-w-md">
            <label className="mt-4 block">
              <span className="text-gray-700">
                Name <sup className="text-red-500">*</sup>
              </span>
              <input
                type="text"
                name="name"
                autoComplete="name"
                value={name}
                placeholder="Your full name"
                onChange={(e) => setName(e.target.value)}
                className={fieldClass}
                required
              />
            </label>
            <div className="flex-col gap-8 md:flex-row">
              <label className="mt-6 block">
                <span className="text-gray-700">
                  Email <sup className="text-red-500">*</sup>
                </span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  placeholder="your@email.com"
                  onChange={(e) => setEmail(e.target.value)}
                  className={fieldClass}
                  required
                />
              </label>
              <label className="mt-6 block">
                <span className="text-gray-700">Phone number</span>
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  inputMode="tel"
                  value={phone}
                  placeholder="123-456-7890"
                  onChange={(e) => setPhone(formatPhone(e.target.value))}
                  className={fieldClass}
                />
              </label>
            </div>
            <label className="mt-6 block">
              <span className="text-gray-700">Have a question?</span>
              <input
                type="text"
                name="question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className={fieldClass}
              />
            </label>
            <label className="mt-6 block">
              <span className="text-gray-700">
                Tell us about your space <sup className="text-red-500">*</sup>
              </span>
              <textarea
                className={`${fieldClass} text-sm`}
                rows={5}
                name="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </label>
            {/*
              Honeypot. Positioned off-screen rather than `display: none`,
              which form-filling bots commonly skip. `aria-hidden` keeps it
              from assistive technology, `tabIndex={-1}` out of the tab order,
              and `autoComplete="off"` stops a browser filling it for a real
              visitor.
            */}
            <div
              aria-hidden="true"
              className="absolute -left-[9999px] size-px overflow-hidden"
            >
              <label>
                Leave this field empty
                <input
                  type="text"
                  name="_gotcha"
                  tabIndex={-1}
                  autoComplete="off"
                  value={gotcha}
                  onChange={(e) => setGotcha(e.target.value)}
                />
              </label>
            </div>
            {error && (
              <p role="alert" className="mt-2 text-sm text-red-600">
                Error: {error}
              </p>
            )}
            <button
              className={`${ButtonLargeSecondary} mt-8 w-full rounded-full border border-gray-700`}
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? 'Sending…' : 'Submit'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
