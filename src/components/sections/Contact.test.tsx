import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Contact } from './Contact'

const fillAndSubmit = async ({ honeypot = '' } = {}) => {
  const user = userEvent.setup()
  const { container } = render(<Contact />)

  if (honeypot) {
    await user.type(
      container.querySelector<HTMLInputElement>('input[name="_gotcha"]')!,
      honeypot
    )
  }
  await user.type(screen.getByLabelText(/^name/i), 'Test Person')
  await user.type(screen.getByLabelText(/^email/i), 'test@example.com')
  await user.type(screen.getByLabelText(/tell us about your space/i), 'Garage')
  await user.click(screen.getByRole('button', { name: /submit/i }))

  return user
}

const respondWith = (body: unknown) => {
  const fetchMock = vi.fn(async () => ({ json: async () => body }) as Response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

type Gtag = NonNullable<Window['gtag']>

const eventsSent = (gtag: ReturnType<typeof vi.fn<Gtag>>) =>
  gtag.mock.calls.map(([, name]) => name)

describe('<Contact />', () => {
  let gtag: ReturnType<typeof vi.fn<Gtag>>

  beforeEach(() => {
    gtag = vi.fn<Gtag>()
    window.gtag = gtag
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    delete window.gtag
  })

  it('counts a lead only once the submission is accepted', async () => {
    const fetchMock = respondWith({ code: 200 })

    await fillAndSubmit()

    expect(
      await screen.findByText(/thanks for getting in touch/i)
    ).toBeInTheDocument()
    expect(eventsSent(gtag)).toEqual(['form_submit_attempt', 'generate_lead'])

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(JSON.parse(init.body as string)).toMatchObject({
      name: 'Test Person',
      email: 'test@example.com',
      message: 'Garage',
      referrer: '(none)',
      _gotcha: ''
    })
  })

  it('keeps the honeypot away from people and does not count bots as leads', async () => {
    const fetchMock = respondWith({ code: 200 })

    const { container } = render(<Contact />)
    const trap = container.querySelector<HTMLInputElement>(
      'input[name="_gotcha"]'
    )!
    expect(trap.closest('[aria-hidden="true"]')).not.toBeNull()
    expect(trap).toHaveAttribute('tabindex', '-1')
    expect(trap).toHaveAttribute('autocomplete', 'off')
    expect(screen.getAllByRole('textbox')).not.toContain(trap)
    cleanup()

    await fillAndSubmit({ honeypot: 'spam' })
    await screen.findByText(/thanks for getting in touch/i)

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(JSON.parse(init.body as string)._gotcha).toBe('spam')
    expect(eventsSent(gtag)).toEqual(['form_submit_attempt'])
  })

  it('does not count a lead when the submission is rejected', async () => {
    respondWith({ code: 422, message: 'Nope' })

    await fillAndSubmit()

    expect(await screen.findByRole('alert')).toHaveTextContent('Nope')
    expect(eventsSent(gtag)).toEqual(['form_submit_attempt'])
  })

  it('does not count a lead when the request fails outright', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('Failed to fetch')
      })
    )

    await fillAndSubmit()

    // Says what happened and what to do, not the browser's "Failed to fetch".
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/did not send.*try again/i)
    expect(alert).not.toHaveTextContent(/failed to fetch/i)
    expect(eventsSent(gtag)).toEqual(['form_submit_attempt'])
  })
})
