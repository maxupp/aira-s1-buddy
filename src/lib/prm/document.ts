/**
 * Lossless reader/writer for the S-1's .PRM text files.
 *
 * Every line is kept verbatim and only the value of an edited key is replaced, so
 * fields we do not understand survive a round trip byte for byte.
 */

const LINE = /^([^=]*?)(\s*=\s*)(.*)$/
const INTEGER = /^-?\d+$/

type Line = { key: string; separator: string; value: string } | { raw: string }

export class PrmFormatError extends Error {
  override name = 'PrmFormatError'
}

export class PrmDocument {
  readonly #lines: Line[]
  readonly #newline: string
  readonly #index = new Map<string, number>()

  private constructor(lines: Line[], newline: string) {
    this.#lines = lines
    this.#newline = newline
    lines.forEach((line, i) => {
      if (!('key' in line)) return
      if (this.#index.has(line.key)) throw new PrmFormatError(`Duplicate key "${line.key}"`)
      this.#index.set(line.key, i)
    })
  }

  static parse(text: string): PrmDocument {
    const newline = text.includes('\r\n') ? '\r\n' : '\n'
    const lines = text.split(newline).map((raw): Line => {
      const match = /^[;#]/.test(raw) ? null : LINE.exec(raw)
      return match ? { key: match[1], separator: match[2], value: match[3] } : { raw }
    })
    const document = new PrmDocument(lines, newline)
    if (!document.has('LENG') || !document.has('STEP_NOTE 1')) {
      throw new PrmFormatError('Not an S-1 pattern: LENG or STEP_NOTE is missing')
    }
    return document
  }

  has(key: string): boolean {
    return this.#index.has(key)
  }

  getText(key: string): string {
    return this.#entry(key).value
  }

  /** Replaces the value of an existing key. Keys are never added: the S-1 always writes them all. */
  setText(key: string, value: string): void {
    if (/[\r\n]/.test(value)) throw new PrmFormatError(`Value of "${key}" contains a line break`)
    this.#entry(key).value = value
  }

  getInt(key: string): number {
    const text = this.getText(key).trim()
    if (!INTEGER.test(text)) throw new PrmFormatError(`"${key}" is not a whole number: "${text}"`)
    return Number(text)
  }

  setInt(key: string, value: number): void {
    if (!Number.isInteger(value)) throw new RangeError(`"${key}" needs a whole number, got ${value}`)
    this.setText(key, String(value))
  }

  clone(): PrmDocument {
    return PrmDocument.parse(this.toString())
  }

  toString(): string {
    return this.#lines
      .map((line) => ('raw' in line ? line.raw : line.key + line.separator + line.value))
      .join(this.#newline)
  }

  #entry(key: string) {
    const index = this.#index.get(key)
    const line = index === undefined ? undefined : this.#lines[index]
    if (!line || !('key' in line)) throw new PrmFormatError(`Missing key "${key}"`)
    return line
  }
}
