// Data lives in data/payroll.json on disk, read and written through the dev server (see vite.config.js).

// Older versions kept data in this browser's localStorage; it seeds the file on first run.
function readLegacy(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? []
  } catch {
    return []
  }
}

export async function loadData() {
  const res = await fetch('/api/data')
  if (!res.ok) throw new Error(`Load failed: ${res.status}`)
  const data = await res.json()
  if (data) return data
  return { employees: readLegacy('itp_employees'), slips: readLegacy('itp_slips') }
}

export async function saveData(data) {
  const res = await fetch('/api/data', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(`Save failed: ${res.status}`)
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}
