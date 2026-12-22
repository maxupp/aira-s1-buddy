import { describe, expect, it } from 'vitest'
import { findParameter } from '../s1/parameters'
import { dialArc, dialPoint, fraction, parseTyped } from './dial'

const format = (cc: number) => findParameter(cc)!.format!

describe('typing a value', () => {
  it.each([
    ['a displayed number', '255', 74, 127],
    ['a number between two steps', '100', 74, 50],
    ['a number beyond the end', '999', 74, 127],
    ['a signed number', '+7', 85, 71],
    ['a typographic minus', '−12', 85, 52],
    ['a pan position', 'l20', 10, 44],
    ['a decimal', '1.5', 102, 4],
  ])('accepts %s', (_, text, cc, expected) => {
    const [min, max] = findParameter(cc)!.ccRange ?? [0, 127]
    expect(parseTyped(text, min, max, format(cc))).toBe(expected)
  })

  it.each(['', '  ', 'loud'])('rejects "%s"', (text) => {
    expect(parseTyped(text, 0, 127, format(74))).toBeNull()
  })

  it('picks from a list by name only', () => {
    const list = (i: number) => ['1/4', '1/8D', '1/8'][i]
    expect(parseTyped('1/8d', 0, 2, list)).toBe(1)
    expect(parseTyped('3', 0, 2, list)).toBeNull()
  })
})

describe('dial geometry', () => {
  it('puts the middle of the range at the top', () => {
    const [x, y] = dialPoint(0.5, 10)
    expect(x).toBeCloseTo(0)
    expect(y).toBeCloseTo(-10)
  })

  it('draws the same arc in either direction', () => {
    expect(dialArc(0.5, 0.2, 10)).toBe(dialArc(0.2, 0.5, 10))
  })

  it.each([[-5, 0], [64, 0.5], [500, 1]])('places %i within the range', (value, expected) => {
    expect(fraction(value, 0, 128)).toBe(expected)
  })
})
