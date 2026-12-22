export const BANKS = 4
export const PATTERNS_PER_BANK = 16
export const SLOT_COUNT = BANKS * PATTERNS_PER_BANK

const FILE_NAME = /^S1_PTN([1-4])-(0[1-9]|1[0-6])\.PRM$/i

/** "2-05" for slot 20. Slots are the zero-based MIDI program numbers. */
export function slotName(slot: number): string {
  if (!Number.isInteger(slot) || slot < 0 || slot >= SLOT_COUNT) throw new RangeError(`No pattern slot ${slot}`)
  const bank = Math.floor(slot / PATTERNS_PER_BANK) + 1
  return `${bank}-${String((slot % PATTERNS_PER_BANK) + 1).padStart(2, '0')}`
}

export const slotFileName = (slot: number) => `S1_PTN${slotName(slot)}.PRM`

export function slotFromFileName(name: string): number | null {
  const match = FILE_NAME.exec(name)
  return match ? (Number(match[1]) - 1) * PATTERNS_PER_BANK + Number(match[2]) - 1 : null
}
