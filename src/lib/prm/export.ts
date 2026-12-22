import type { PrmDocument } from './document'
import { slotFileName } from './slots'

const macCompanion = (fileName: string) => `._${fileName}`

/**
 * Writes patterns into a folder and reads each one back to check it.
 * macOS adds a hidden companion next to files copied to the S-1's drive, so that is removed as well.
 */
export async function writePatterns(folder: FileSystemDirectoryHandle, patterns: Iterable<[number, PrmDocument]>): Promise<number> {
  let written = 0
  for (const [slot, doc] of patterns) {
    const name = slotFileName(slot)
    const text = doc.toString()
    const file = await folder.getFileHandle(name, { create: true })
    const stream = await file.createWritable()
    await stream.write(text)
    await stream.close()
    if ((await (await file.getFile()).text()) !== text) throw new Error(`${name} did not save correctly`)
    await removeIfPresent(folder, macCompanion(name))
    written++
  }
  return written
}

async function removeIfPresent(folder: FileSystemDirectoryHandle, name: string): Promise<void> {
  try {
    await folder.removeEntry(name)
  } catch (error) {
    if (!(error instanceof DOMException && error.name === 'NotFoundError')) throw error
  }
}
