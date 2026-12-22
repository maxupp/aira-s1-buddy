/** Test helper: a blank pattern with some values replaced. */
import { blankPatternText } from './blank'
import { PrmDocument } from './document'

export function patternText(overrides: Record<string, number | string> = {}): string {
  const doc = PrmDocument.parse(blankPatternText())
  for (const [key, value] of Object.entries(overrides)) doc.setText(key, String(value))
  return doc.toString()
}

export const testPattern = (overrides = {}) => PrmDocument.parse(patternText(overrides))
