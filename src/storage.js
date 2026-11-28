const EMPLOYEES_KEY = 'itp_employees'
const SLIPS_KEY = 'itp_slips'

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? []
  } catch {
    return []
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function loadEmployees() {
  return read(EMPLOYEES_KEY)
}

export function saveEmployees(employees) {
  write(EMPLOYEES_KEY, employees)
}

export function loadSlips() {
  return read(SLIPS_KEY)
}

export function saveSlips(slips) {
  write(SLIPS_KEY, slips)
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}
