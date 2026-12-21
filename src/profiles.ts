import historical from './historical.json'
import type { Driver } from './types'

const aliases: Record<string, string> = {
  'red bull racing': 'red-bull',
  'haas f1 team': 'haas',
  'racing bulls': 'racing-bulls',
}

const bases: Record<string, string> = {
  alpine: 'Enstone, United Kingdom',
  'aston-martin': 'Silverstone, United Kingdom',
  audi: 'Hinwil, Switzerland',
  cadillac: 'Silverstone, United Kingdom',
  ferrari: 'Maranello, Italy',
  haas: 'Kannapolis, United States',
  mclaren: 'Woking, United Kingdom',
  mercedes: 'Brackley, United Kingdom',
  'racing-bulls': 'Faenza, Italy',
  'red-bull': 'Milton Keynes, United Kingdom',
  williams: 'Grove, United Kingdom',
}

function normalized(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ').trim()
}

export function teamProfile(name: string) {
  const key = normalized(name)
  const alias = aliases[key]
  return historical.constructors.find(team => team.id === alias ||
    normalized(team.name) === key || normalized(team.fullName) === key) || null
}

export function teamBase(id: string): string | null {
  return bases[id] || null
}

export function historyName(id: string): string {
  return historical.constructors.find(team => team.id === id)?.name || id
}

export function driverProfile(driver: Driver) {
  const name = normalized(driver.full_name)
  const exact = historical.drivers.filter(item => normalized(item.name) === name || normalized(item.fullName) === name)
  if (exact.length === 1) return exact[0]
  const surname = name.split(' ').pop()
  const matches = historical.drivers.filter(item => item.abbreviation === driver.name_acronym &&
    normalized(item.name).split(' ').filter(part => part !== 'jr').pop() === surname)
  return matches.length === 1 ? matches[0] : null
}
