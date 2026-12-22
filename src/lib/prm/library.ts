/** Remembers the last opened backup in the browser, so it does not have to be opened on every visit. */
const DATABASE = 's1-buddy'
const STORE = 'library'
const KEY = 'backup'

function settle<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function withStore<T>(mode: IDBTransactionMode, use: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const open = indexedDB.open(DATABASE, 1)
  open.onupgradeneeded = () => open.result.createObjectStore(STORE)
  const database = await settle(open)
  try {
    return await settle(use(database.transaction(STORE, mode).objectStore(STORE)))
  } finally {
    database.close()
  }
}

/** Pattern texts by slot. */
export type Library = Map<number, string>

export const saveLibrary = (library: Library) => withStore('readwrite', (store) => store.put(library, KEY))
export const loadLibrary = (): Promise<Library | undefined> => withStore('readonly', (store) => store.get(KEY))
