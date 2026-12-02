// One save slot in the browser's storage (stays on this device; clearing site data erases it).
// What's kept: the shop's name, day and time, money, stock, the bodega, placed machines (position,
// wear, broken or not), a pending delivery and a pending técnico. Customers and open tickets aren't.
const KEY = 'historia-de-fotocopias:save'
const VERSION = 1

const storage = () => {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null // storage blocked (private mode, etc.)
  }
}

export function hasSave() {
  return loadSave() !== null
}

export function loadSave() {
  try {
    storage()?.removeItem(`${KEY}:respaldo`) // leftover copy from the old-save gift, no longer used
    const data = JSON.parse(storage()?.getItem(KEY) ?? 'null')
    return data?.version === VERSION ? data : null
  } catch {
    return null
  }
}

export function writeSave(data) {
  try {
    storage()?.setItem(KEY, JSON.stringify({ version: VERSION, savedAt: Date.now(), ...data }))
    return true
  } catch {
    return false
  }
}

// Changes one thing in the save that's already there (e.g. the shop's name from Ajustes), without
// saving the rest of the game as it is now.
export function patchSave(changes) {
  const data = loadSave()
  if (!data) return false
  try {
    storage()?.setItem(KEY, JSON.stringify({ ...data, ...changes }))
    return true
  } catch {
    return false
  }
}

export function clearSave() {
  try {
    storage()?.removeItem(KEY)
  } catch {
    // nothing to clear
  }
}
