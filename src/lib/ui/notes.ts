const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']

/** Named as on the S-1, where MIDI note 0 is C-1 and note 60 is C4. */
export const noteName = (note: number) => `${NAMES[note % 12]}${Math.floor(note / 12) - 1}`
export const isSharp = (note: number) => NAMES[note % 12].length > 1
