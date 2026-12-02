/// <reference types="node" />
// Scoped to this file, as in structured-data.test.ts.

import { readFileSync } from 'node:fs'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { FAQ } from 'components/sections/FAQ'

type Question = { name: string; acceptedAnswer: { text: string } }

/**
 * Search engines only accept `FAQPage` markup for questions and answers a
 * visitor can read on the page. The markup lives in index.html and the visible
 * text in FAQ.tsx, so nothing but this test stops one being edited without the
 * other.
 */
describe('FAQ structured data', () => {
  const marked = (() => {
    const html = readFileSync('index.html', 'utf8')
    const match = html.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
    )
    if (!match?.[1]) throw new Error('no JSON-LD block found in index.html')
    const graph = JSON.parse(match[1])['@graph'] as Record<string, unknown>[]
    const page = graph.find((node) => node['@type'] === 'FAQPage')
    return (page?.mainEntity ?? []) as Question[]
  })()

  // Whitespace differs between JSX text and a JSON string; the words must not.
  const squash = (text: string | null) => (text ?? '').replace(/\s+/g, '')

  it('matches the questions and answers shown on the page, in order', async () => {
    const user = userEvent.setup()
    render(<FAQ />)

    const buttons = screen.getAllByRole('button')
    for (const button of buttons) await user.click(button)

    const shown = buttons.map((button) => ({
      question: squash(button.textContent),
      answer: squash(
        document.getElementById(button.getAttribute('aria-controls') ?? '')
          ?.textContent ?? null
      )
    }))

    expect(
      marked.map((entry) => ({
        question: squash(entry.name),
        answer: squash(entry.acceptedAnswer.text)
      }))
    ).toEqual(shown)
    expect(shown.length).toBeGreaterThan(0)
  })
})
