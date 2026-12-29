import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import postcss from 'postcss'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const root = postcss.parse(read('./account.css'))
const scope = '[data-surface="account"]'
const tokens = [
  '--account-page-max-width', '--account-auth-max-width', '--account-page-gutter',
  '--account-section-gap', '--account-card-padding', '--account-form-gap',
]
const classes = ['page', 'stack', 'auth', 'auth-card', 'card-padding', 'form']

describe('the account/admin surface preset', () => {
  it('is imported by the public theme', () => {
    expect(read('../theme.css')).toContain("@import './surfaces/account.css';")
  })
  it('only declares new account-specific layout tokens, on the opt-in selector', () => {
    const declaration = root.nodes.find((n) => n.type === 'rule' && n.selector === scope)
    expect(declaration.nodes.map((n) => n.prop)).toEqual(tokens)
    root.walkDecls((d) => {
      if (d.prop.startsWith('--')) {
        expect(d.parent.selector).toBe(scope)
        expect(tokens).toContain(d.prop)
      }
      expect(d.prop).not.toMatch(/color|shadow|font-family|^--(bg|fg|border|action|brand|gray|primary|sidebar)/)
      expect(d.value).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|var\(--(brand|gray)-/i)
    })
  })
  it('does not style existing applications unless explicitly selected', () => {
    expect(root.nodes.filter((n) => n.type === 'rule').map((n) => n.selector)).toEqual([
      scope, ...classes.map((c) => scope + ' .eui-account-' + c),
    ])
  })
})
