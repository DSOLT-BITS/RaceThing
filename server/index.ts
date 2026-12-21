import { DeskThing } from '@deskthing/server'
import { DESKTHING_EVENTS } from '@deskthing/types'
import type { ChampionshipDriver, ChampionshipTeam, Dashboard, Driver, Session } from '../src/types'
import { championshipDrivers, championshipTeams, latestStartedRace, makeRoster, makeStandings, selectSession } from './model'
import { makeSchedule, makeScheduleEntry } from './schedule'

const BASE = 'https://api.openf1.org'
let token = ''
let tokenExpires = 0
let sessions: Session[] = []
let scheduleExpires = 0
let timer: ReturnType<typeof setInterval> | undefined
let removeGet: (() => void) | undefined
let running = false
let busy = false
let lastRequestAt = 0
let previousSessions: Session[] = []
let previousYear = 0
let championshipSessionKey: number | null = null
let championshipExpires = 0
let rosterSessionKey: number | null = null
let rosterExpires = 0
let dashboard: Dashboard = {
  session: null, schedule: [], selectedTimes: null, weekendStart: null, mode: 'countdown', standings: [], lap: null,
  weather: null, status: 'Connecting', winner: null, updatedAt: '', serverTime: '', error: null,
  championship: null, championshipError: null, roster: null, rosterError: null,
}

function sendDashboard(): void {
  DeskThing.send({ type: 'dashboard', payload: { ...dashboard, serverTime: new Date().toISOString() } })
}

async function authenticate(): Promise<void> {
  const username = process.env.OPENF1_USERNAME
  const password = process.env.OPENF1_PASSWORD
  if (!username || !password) throw new Error('Set OPENF1_USERNAME and OPENF1_PASSWORD on the DeskThing computer for live data.')
  if (token && Date.now() < tokenExpires) return
  const response = await fetch(`${BASE}/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username, password }),
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) throw new Error(`OpenF1 sign-in failed (HTTP ${response.status}). Check your subscription and credentials.`)
  const result: { access_token: string; expires_in: number } = await response.json()
  if (!result.access_token) throw new Error('OpenF1 did not return an access token.')
  token = result.access_token
  tokenExpires = Date.now() + Math.max(0, (result.expires_in - 60) * 1000)
}

async function getRows<T>(path: string, authenticated = false): Promise<T[]> {
  if (authenticated) await authenticate()
  const delay = Math.max(0, 350 - (Date.now() - lastRequestAt))
  if (delay) await new Promise(resolve => setTimeout(resolve, delay))
  lastRequestAt = Date.now()
  const response = await fetch(`${BASE}/v1/${path}`, {
    headers: authenticated ? { Authorization: `Bearer ${token}` } : {},
    signal: AbortSignal.timeout(15000),
  })
  if (response.status === 404) return []
  if (!response.ok) {
    if (response.status === 401) token = ''
    throw new Error(`OpenF1 ${path.split('?')[0]} returned HTTP ${response.status}.`)
  }
  const data: unknown = await response.json()
  if (!Array.isArray(data)) throw new Error('OpenF1 returned an unexpected response.')
  return data as T[]
}

async function refreshChampionshipAndRoster(now: number): Promise<void> {
  const year = new Date(now).getUTCFullYear()
  let candidates = sessions.filter(session => new Date(session.date_start).getUTCFullYear() === year)
  try {
    if (!latestStartedRace(candidates, now)) {
      if (previousYear !== year - 1) {
        previousSessions = await getRows<Session>(`sessions?year=${year - 1}`)
        previousYear = year - 1
      }
      candidates = [...previousSessions, ...candidates]
    }
    const race = latestStartedRace(candidates, now)
    if (!race) {
      dashboard = { ...dashboard, championship: null, championshipError: 'No completed or current race is available for championship standings.' }
    } else if (race.session_key !== championshipSessionKey || now >= championshipExpires) {
      if (race.session_key !== championshipSessionKey) {
        dashboard = { ...dashboard, championship: null, championshipError: null }
        championshipSessionKey = race.session_key
      }
      const auth = now < Date.parse(race.date_end) + 30 * 60_000
      const query = `session_key=${race.session_key}`
      const driverRows = await getRows<ChampionshipDriver>(`championship_drivers?${query}`, auth)
      const teamRows = await getRows<ChampionshipTeam>(`championship_teams?${query}`, auth)
      if (!driverRows.length || !teamRows.length) throw new Error('Championship standings have not been published for this race yet.')
      const raceYear = new Date(race.date_start).getUTCFullYear()
      const raceSessions = candidates.filter(session => session.session_name === 'Race' && !session.is_cancelled &&
        new Date(session.date_start).getUTCFullYear() === raceYear && Date.parse(session.date_start) <= Date.parse(race.date_start))
      const driverQuery = raceSessions.map(session => `session_key=${session.session_key}`).join('&')
      const drivers = await getRows<Driver & { session_key: number }>(`drivers?${driverQuery}`, auth)
      dashboard = { ...dashboard, championship: {
        year: raceYear, sessionName: race.meeting_name || race.location,
        drivers: championshipDrivers(driverRows, drivers, raceSessions),
        teams: championshipTeams(teamRows), updatedAt: new Date().toISOString(),
      }, championshipError: null }
      championshipExpires = now + (auth ? 30_000 : 15 * 60_000)
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected championship error.'
    console.error('[Race Weekend] Championship:', message)
    dashboard = { ...dashboard, championshipError: message }
    championshipExpires = now + 30_000
  }

  try {
    const rosterSession = candidates.filter(session => !session.is_cancelled &&
      Number.isFinite(Date.parse(session.date_end)) && Date.parse(session.date_end) + 30 * 60_000 <= now)
      .sort((a, b) => Date.parse(b.date_start) - Date.parse(a.date_start))[0]
    if (!rosterSession) {
      dashboard = { ...dashboard, roster: null, rosterError: 'No recent session roster is available.' }
    } else if (rosterSession.session_key !== rosterSessionKey || now >= rosterExpires) {
      if (rosterSession.session_key !== rosterSessionKey) {
        dashboard = { ...dashboard, roster: null, rosterError: null }
        rosterSessionKey = rosterSession.session_key
      }
      const drivers = await getRows<Driver>(`drivers?session_key=${rosterSession.session_key}`)
      const roster = makeRoster(drivers, rosterSession)
      if (!roster.teams.length) throw new Error('The team roster has not been published for this session yet.')
      dashboard = { ...dashboard, roster, rosterError: null }
      rosterExpires = now + 15 * 60_000
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected team roster error.'
    console.error('[Race Weekend] Teams:', message)
    dashboard = { ...dashboard, rosterError: message }
    rosterExpires = now + 30_000
  }
}

async function refresh(): Promise<void> {
  if (busy) return
  busy = true
  try {
    const now = Date.now()
    if (now >= scheduleExpires) {
      const year = new Date(now).getUTCFullYear()
      const currentSessions = await getRows<Session>(`sessions?year=${year}`)
      const nextSessions = await getRows<Session>(`sessions?year=${year + 1}`)
      const currentMeetings = await getRows<{ meeting_key: number; meeting_name: string; is_cancelled?: boolean }>(`meetings?year=${year}`)
      const nextMeetings = await getRows<{ meeting_key: number; meeting_name: string; is_cancelled?: boolean }>(`meetings?year=${year + 1}`)
      const meetings = new Map([...currentMeetings, ...nextMeetings].map(meeting => [meeting.meeting_key, meeting]))
      sessions = [...currentSessions, ...nextSessions].map(session => {
        const meeting = meetings.get(session.meeting_key)
        return { ...session, meeting_name: meeting?.meeting_name, is_cancelled: session.is_cancelled || meeting?.is_cancelled }
      })
      scheduleExpires = now + 15 * 60_000
    }
    const selected = selectSession(sessions, now)
    const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone
    const schedule = makeSchedule(sessions, now, localZone)
    const next: Dashboard = {
      ...dashboard, ...selected, schedule, selectedTimes: selected.session ? makeScheduleEntry(selected.session, localZone) : null,
      standings: [], lap: null, weather: null, winner: null,
      status: selected.mode === 'countdown' ? 'UP NEXT' : selected.mode === 'live' ? 'SESSION IN PROGRESS' : 'SESSION ENDED',
      updatedAt: new Date().toISOString(), serverTime: new Date().toISOString(), error: null,
    }
    if (dashboard.session?.session_key !== selected.session?.session_key) dashboard = next
    if (selected.session && selected.mode !== 'countdown') {
      const key = selected.session.session_key
      const auth = now < Date.parse(selected.session.date_end) + 30 * 60_000
      const query = `session_key=${key}`
      const drivers = await getRows<Driver>(`drivers?${query}`, auth)
      const positions = await getRows<{ driver_number: number; date: string; position: number }>(`position?${query}`, auth)
      const intervals = await getRows<{ driver_number: number; date: string; gap_to_leader: number | string | null }>(`intervals?${query}`, auth)
      const laps = await getRows<{ lap_number: number }>(`laps?${query}`, auth)
      const weather = await getRows<{ date: string; air_temperature: number; track_temperature: number; rainfall: number }>(`weather?${query}`, auth)
      const control = await getRows<{ date: string; message: string; flag?: string }>(`race_control?${query}`, auth)
      next.standings = makeStandings(drivers, positions, intervals)
      next.lap = laps.reduce<number | null>((max, lap) => Math.max(max || 0, lap.lap_number || 0), null) || null
      next.weather = weather.sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0] || null
      const latestControl = control.sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0]
      if (latestControl?.message) next.status = latestControl.message
      if (selected.session.session_name === 'Race') {
        const results = await getRows<{ position: number; driver_number: number }>(`session_result?${query}&position=1`, auth)
        const winner = drivers.find(driver => driver.driver_number === results[0]?.driver_number)
        if (winner) {
          next.winner = winner
          next.mode = 'finished'
          next.status = 'RACE RESULT'
        }
      }
    }
    dashboard = next
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected OpenF1 error.'
    console.error('[Race Weekend]', message)
    dashboard = { ...dashboard, error: message }
  } finally {
    await refreshChampionshipAndRoster(Date.now())
    busy = false
    if (running) sendDashboard()
  }
}

const start = async () => {
  await DeskThing.initSettings({})
  running = true
  removeGet = DeskThing.on('get', sendDashboard)
  void refresh()
  timer = setInterval(() => { void refresh() }, 30000)
}

const stop = async () => {
  running = false
  if (timer) clearInterval(timer)
  removeGet?.()
}

DeskThing.on(DESKTHING_EVENTS.START, start)
DeskThing.on(DESKTHING_EVENTS.STOP, stop)
