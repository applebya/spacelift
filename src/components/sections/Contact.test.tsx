import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Contact } from './Contact'

const fillAndSubmit = async () => {
  const user = userEvent.setup()
  render(<Contact />)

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
      referrer: '(none)'
    })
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

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(eventsSent(gtag)).toEqual(['form_submit_attempt'])
  })
})
