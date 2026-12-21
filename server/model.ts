import type { ChampionshipDriver, ChampionshipTeam, Driver, Session, Standing, TeamRoster } from '../src/types'

export function latestStartedRace(sessions: Session[], now: number): Session | null {
  return sessions.filter(session => session.session_name === 'Race' && !session.is_cancelled &&
    Number.isFinite(Date.parse(session.date_start)) && Date.parse(session.date_start) <= now)
    .sort((a, b) => Date.parse(b.date_start) - Date.parse(a.date_start))[0] || null
}

export function championshipDrivers(rows: ChampionshipDriver[], drivers: (Driver & { session_key: number })[], sessions: Session[]): ChampionshipDriver[] {
  const starts = new Map(sessions.map(session => [session.session_key, Date.parse(session.date_start)]))
  const byNumber = new Map<number, Driver & { session_key: number }>()
  for (const driver of drivers) {
    const previous = byNumber.get(driver.driver_number)
    if (!previous || (starts.get(driver.session_key) ?? 0) > (starts.get(previous.session_key) ?? 0)) byNumber.set(driver.driver_number, driver)
  }
  return rows.map(row => ({ ...row, driver: byNumber.get(row.driver_number) }))
    .sort((a, b) => a.position_current - b.position_current)
}

export function championshipTeams(rows: ChampionshipTeam[]): ChampionshipTeam[] {
  return [...rows].sort((a, b) => a.position_current - b.position_current)
}

export function makeRoster(drivers: Driver[], session: Session): TeamRoster {
  const teams = new Map<string, TeamRoster['teams'][number]>()
  for (const driver of drivers) {
    if (!driver.team_name) continue
    const team = teams.get(driver.team_name) || { name: driver.team_name, colour: driver.team_colour, drivers: [] }
    if (!team.drivers.some(existing => existing.driver_number === driver.driver_number)) team.drivers.push(driver)
    teams.set(team.name, team)
  }
  return {
    year: new Date(session.date_start).getUTCFullYear(),
    sessionName: `${session.meeting_name || session.location} · ${session.session_name}`,
    teams: [...teams.values()].sort((a, b) => a.name.localeCompare(b.name)),
  }
}

export function selectSession(sessions: Session[], now: number): { session: Session | null; weekendStart: string | null; mode: 'countdown' | 'live' | 'finished' } {
  const valid = sessions.filter(s => !s.is_cancelled && Number.isFinite(Date.parse(s.date_start)) && Number.isFinite(Date.parse(s.date_end)))
  const ordered = valid.sort((a, b) => Date.parse(a.date_start) - Date.parse(b.date_start))
  const active = ordered.find(s => Date.parse(s.date_start) <= now && Date.parse(s.date_end) >= now)
  const current = active || ordered.find(s => Date.parse(s.date_start) <= now && Date.parse(s.date_end) + 30 * 60_000 >= now)
  const upcoming = ordered.find(s => Date.parse(s.date_start) > now)
  const last = ordered.filter(s => Date.parse(s.date_end) < now).pop()
  const recentRace = last?.session_name === 'Race' && now - Date.parse(last.date_end) < 12 * 60 * 60_000 ? last : null
  const chosen = current || recentRace || upcoming || last || null
  if (!chosen) return { session: null, weekendStart: null, mode: 'countdown' }
  const weekendStart = ordered.find(s => s.meeting_key === chosen.meeting_key)?.date_start || chosen.date_start
  return { session: chosen, weekendStart, mode: current ? 'live' : recentRace || !upcoming ? 'finished' : 'countdown' }
}

export function latestByDriver<T extends { driver_number: number; date: string }>(rows: T[]): Map<number, T> {
  const result = new Map<number, T>()
  for (const row of rows) {
    const previous = result.get(row.driver_number)
    if (!previous || Date.parse(row.date) > Date.parse(previous.date)) result.set(row.driver_number, row)
  }
  return result
}

export function makeStandings(drivers: Driver[], positions: { driver_number: number; date: string; position: number }[], intervals: { driver_number: number; date: string; gap_to_leader: number | string | null }[]): Standing[] {
  const latestPositions = latestByDriver(positions)
  const latestIntervals = latestByDriver(intervals)
  return drivers.flatMap(driver => {
    const position = latestPositions.get(driver.driver_number)?.position
    return position == null ? [] : [{ driver, position, gap: latestIntervals.get(driver.driver_number)?.gap_to_leader ?? null }]
  }).sort((a, b) => a.position - b.position)
}
