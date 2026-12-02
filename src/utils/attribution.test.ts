import { readAttribution } from './attribution'

describe('readAttribution', () => {
  it('keeps the utm tags and the referrer, and nothing else', () => {
    expect(
      readAttribution(
        '?utm_source=facebook&utm_medium=social&utm_campaign=spring&fbclid=abc',
        'https://www.facebook.com/'
      )
    ).toEqual({
      utm_source: 'facebook',
      utm_medium: 'social',
      utm_campaign: 'spring',
      referrer: 'https://www.facebook.com/'
    })
  })

  it('marks a missing referrer explicitly and omits empty tags', () => {
    expect(readAttribution('?utm_source=', '')).toEqual({ referrer: '(none)' })
  })
})
