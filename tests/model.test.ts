import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { championshipDrivers, championshipTeams, latestStartedRace, makeRoster, makeStandings, selectSession } from '../server/model'
import { countdown, syncedTime } from '../src/countdown'
import { makeSchedule } from '../server/schedule'
import { groupWeekends } from '../src/weekends'
import { driverProfile, teamBase, teamProfile } from '../src/profiles'
import type { Driver, Session } from '../src/types'

const session = (name: string, start: string, end: string, meeting = 1): Session => ({
  session_key: Date.parse(start), meeting_key: meeting, session_name: name, session_type: name,
  date_start: start, date_end: end, country_name: 'Test', location: 'Circuit',
})
const practice = session('Practice 1', '2026-03-06T10:00:00Z', '2026-03-06T11:00:00Z')
const race = session('Race', '2026-03-08T10:00:00Z', '2026-03-08T12:00:00Z')
const future = session('Race', '2026-03-15T10:00:00Z', '2026-03-15T12:00:00Z', 2)
const testing = session('Day 1', '2026-03-01T10:00:00Z', '2026-03-01T12:00:00Z', 3)

test('selects testing before the next race weekend', () => {
  const result = selectSession([race, testing, future, practice], Date.parse('2026-02-25T00:00:00Z'))
  assert.equal(result.session?.session_name, 'Day 1')
  assert.equal(result.weekendStart, testing.date_start)
  assert.equal(result.mode, 'countdown')
})

test('advances to the next testing session after the current session ends', () => {
  const secondDay = session('Day 2', '2026-03-02T10:00:00Z', '2026-03-02T12:00:00Z', 3)
  const result = selectSession([testing, secondDay, practice, race], Date.parse('2026-03-01T13:00:00Z'))
  assert.equal(result.session?.session_name, 'Day 2')
  assert.equal(result.mode, 'countdown')
})

test('selects the active session over an earlier session in its grace period', () => {
  const next = session('Day 2', '2026-03-01T12:15:00Z', '2026-03-01T14:00:00Z', 3)
  assert.equal(selectSession([testing, next], Date.parse('2026-03-01T12:20:00Z')).session?.session_name, 'Day 2')
})

test('uses the computer clock and calculates full days and remaining time', () => {
  const serverTime = Date.parse('2026-12-21T01:00:00Z')
  const now = syncedTime(serverTime, 50_000, 110_000)
  assert.deepEqual(countdown('2027-02-24T04:00:00Z', now), ['65', '02', '59', '00'])
  assert.deepEqual(countdown('2026-12-21T01:00:00Z', now), ['00', '00', '00', '00'])
})

test('shows track and computer-local times using the event date for daylight saving', () => {
  const bahrain: Session = { ...session('Race', '2027-03-14T15:00:00Z', '2027-03-14T17:00:00Z'), circuit_key: 63 }
  const [entry] = makeSchedule([bahrain], Date.parse('2027-03-01T00:00:00Z'), 'America/New_York')
  assert.match(entry.trackTime || '', /6:00 PM GMT\+3/)
  assert.match(entry.localTime, /11:00 AM EDT/)
})

test('sorts upcoming sessions and does not invent a time zone for an unknown circuit', () => {
  const unknown = { ...future, circuit_key: 9999 }
  const cancelled = { ...practice, is_cancelled: true }
  const result = makeSchedule([unknown, testing, cancelled], Date.parse('2026-02-25T00:00:00Z'), 'UTC')
  assert.deepEqual(result.map(entry => entry.session.session_name), ['Day 1', 'Race'])
  assert.equal(result[1].trackTime, null)
})

test('groups each meeting once and retains completed sessions during its weekend', () => {
  const qualifying = session('Qualifying', '2026-03-07T10:00:00Z', '2026-03-07T11:00:00Z')
  const schedule = makeSchedule([future, race, practice, qualifying, testing], Date.parse('2026-03-07T12:00:00Z'), 'UTC')
  const weekends = groupWeekends(schedule)
  assert.deepEqual(weekends.map(weekend => weekend.meetingKey), [1, 2])
  assert.deepEqual(weekends[0].sessions.map(entry => entry.session.session_name), ['Practice 1', 'Qualifying', 'Race'])
  assert.deepEqual(weekends[1].sessions.map(entry => entry.session.session_name), ['Race'])
})

test('shows live sessions and retains the finished race before advancing', () => {
  assert.equal(selectSession([practice, race, future], Date.parse('2026-03-08T11:00:00Z')).mode, 'live')
  const finished = selectSession([practice, race, future], Date.parse('2026-03-08T13:00:00Z'))
  assert.equal(finished.mode, 'finished')
  assert.equal(finished.session?.session_key, race.session_key)
  assert.equal(selectSession([practice, race, future], Date.parse('2026-03-09T01:00:00Z')).session?.session_key, future.session_key)
})

test('sorts drivers by their latest position and retains their latest gap', () => {
  const drivers: Driver[] = [1, 2].map(n => ({ driver_number: n, full_name: `Driver ${n}`, name_acronym: `D${n}`, team_name: 'Team', team_colour: 'ABCDEF' }))
  const standings = makeStandings(drivers, [
    { driver_number: 1, position: 1, date: '2026-01-01T10:00:00Z' },
    { driver_number: 1, position: 2, date: '2026-01-01T10:01:00Z' },
    { driver_number: 2, position: 1, date: '2026-01-01T10:01:00Z' },
  ], [{ driver_number: 1, date: '2026-01-01T10:01:00Z', gap_to_leader: 2.5 }])
  assert.deepEqual(standings.map(s => [s.driver.driver_number, s.position, s.gap]), [[2, 1, null], [1, 2, 2.5]])
})

test('uses last season until the first race starts and ignores cancelled races', () => {
  const previous = session('Race', '2025-12-07T10:00:00Z', '2025-12-07T12:00:00Z', 4)
  const cancelled = { ...session('Race', '2026-03-02T10:00:00Z', '2026-03-02T12:00:00Z', 5), is_cancelled: true }
  const sessions = [race, previous, testing, cancelled]
  assert.equal(latestStartedRace(sessions, Date.parse('2026-03-08T09:59:59Z'))?.session_key, previous.session_key)
  assert.equal(latestStartedRace(sessions, Date.parse('2026-03-08T10:00:00Z'))?.session_key, race.session_key)
})

test('sorts championship standings and keeps names of drivers absent from the latest race', () => {
  const driver = (n: number, sessionKey: number): Driver & { session_key: number } => ({
    session_key: sessionKey, driver_number: n, full_name: `Driver ${n}`, name_acronym: `D${n}`, team_name: 'Team', team_colour: 'ABCDEF',
  })
  const rows = [
    { driver_number: 1, position_current: 2, points_current: 20 },
    { driver_number: 2, position_current: 1, points_current: 30 },
  ]
  const result = championshipDrivers(rows, [driver(1, race.session_key), driver(2, future.session_key)], [race, future])
  assert.deepEqual(result.map(row => [row.driver?.full_name, row.points_current]), [['Driver 2', 30], ['Driver 1', 20]])
  assert.deepEqual(championshipTeams([
    { team_name: 'B', position_current: 2, points_current: 40 },
    { team_name: 'A', position_current: 1, points_current: 50 },
  ]).map(team => team.team_name), ['A', 'B'])
})

test('groups the selected session roster by team and removes duplicate drivers', () => {
  const driver: Driver = { driver_number: 1, full_name: 'Driver One', name_acronym: 'ONE', team_name: 'Team B', team_colour: 'ABCDEF' }
  const roster = makeRoster([driver, driver, { ...driver, driver_number: 2, full_name: 'Driver Two', team_name: 'Team A' }], race)
  assert.equal(roster.year, 2026)
  assert.deepEqual(roster.teams.map(team => [team.name, team.drivers.length]), [['Team A', 1], ['Team B', 1]])
})

test('matches current roster names to historical profiles without guessing unknown drivers', () => {
  const driver: Driver = { driver_number: 1, full_name: 'Lando NORRIS', name_acronym: 'NOR', team_name: 'McLaren', team_colour: 'ABCDEF' }
  assert.equal(driverProfile(driver)?.name, 'Lando Norris')
  assert.equal(driverProfile({ ...driver, full_name: 'Carlos SAINZ', name_acronym: 'SAI' })?.name, 'Carlos Sainz Jr.')
  assert.equal(driverProfile({ ...driver, full_name: 'Unknown Person', name_acronym: 'NOR' }), null)
  assert.equal(teamProfile('Red Bull Racing')?.id, 'red-bull')
  assert.equal(teamBase('red-bull'), 'Milton Keynes, United Kingdom')
  assert.equal(teamProfile('Unknown Team'), null)
})
