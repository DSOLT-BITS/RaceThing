import { useEffect, useRef, useState } from 'react'
import { createDeskThing } from '@deskthing/client'
import type { Dashboard, ScheduleEntry } from './types'
import { countdown, syncedTime } from './countdown'
import { groupWeekends } from './weekends'
import { driverProfile, historyName, teamBase, teamProfile } from './profiles'
import appImage from '../app-image.jpeg'

const deskthing = createDeskThing<{ type: 'dashboard'; payload: Dashboard }, { type: 'get'; request: 'dashboard' }>()
const trackMaps = import.meta.glob<string>('./track-maps/*.svg', { eager: true, query: '?url', import: 'default' })

function formatGap(gap: number | string | null, position: number): string {
  if (position === 1) return 'LEADER'
  if (typeof gap === 'number') return `+${gap.toFixed(3)}`
  return gap || '—'
}

function SessionTimes({ entry }: { entry: ScheduleEntry }) {
  return <div className="session-times">
    <div><small>TRACK TIME</small><span>{entry.trackTime || 'Time zone unavailable'}</span></div>
    <div><small>YOUR TIME</small><span>{entry.localTime}</span></div>
  </div>
}

function TrackMap({ circuitKey, name }: { circuitKey?: number; name: string }) {
  const image = circuitKey == null ? undefined : trackMaps[`./track-maps/${circuitKey}.svg`]
  return image ? <img className="track-map" src={image} alt={`${name} circuit layout`} /> :
    <div className="track-map-missing">CIRCUIT MAP<br />UNAVAILABLE</div>
}

export default function App() {
  const [data, setData] = useState<Dashboard | null>(null)
  const [now, setNow] = useState(Date.now())
  const [celebrate, setCelebrate] = useState(false)
  const [view, setView] = useState<'main' | 'weekends' | 'sessions' | 'drivers' | 'teams' | 'roster' | 'team-detail' | 'info-menu' | 'track-info' | 'live-updates' | 'weather'>('main')
  const [weekendIndex, setWeekendIndex] = useState(0)
  const [sessionIndex, setSessionIndex] = useState(0)
  const [meetingKey, setMeetingKey] = useState<number | null>(null)
  const [statsIndex, setStatsIndex] = useState(0)
  const [infoMenuIndex, setInfoMenuIndex] = useState(0)
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null)
  const celebrated = useRef<number | null>(null)
  const clockAnchor = useRef<{ serverTime: number; receivedAt: number } | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const weekends = groupWeekends(data?.schedule || [])
  const activeWeekend = weekends.find(weekend => weekend.meetingKey === meetingKey)
  const rosterTeam = data?.roster?.teams.find(team => team.name === selectedTeam)
  const profile = rosterTeam ? teamProfile(rosterTeam.name) : null
  const listLength = view === 'weekends' ? weekends.length : view === 'sessions' ? activeWeekend?.sessions.length || 0 :
    view === 'drivers' ? data?.championship?.drivers.length || 0 : view === 'teams' ? data?.championship?.teams.length || 0 :
      view === 'roster' ? data?.roster?.teams.length || 0 : 0
  const selectedIndex = view === 'weekends' ? weekendIndex : view === 'sessions' ? sessionIndex : statsIndex

  const openStats = (screen: 'drivers' | 'teams' | 'roster') => {
    document.body.focus()
    setStatsIndex(0)
    setView(screen)
  }

  const openTeam = (index: number) => {
    const team = data?.roster?.teams[index]
    if (!team) return
    document.body.focus()
    setStatsIndex(index)
    setSelectedTeam(team.name)
    setView('team-detail')
  }

  const infoMenuOptions = ['track-info', 'live-updates', 'weather'] as const

  const openInfoMenu = () => {
    document.body.focus()
    setInfoMenuIndex(0)
    setView('info-menu')
  }

  const selectInfoOption = () => {
    document.body.focus()
    setView(infoMenuOptions[infoMenuIndex] as any)
  }
  const openWeekends = () => {
    document.body.focus()
    setWeekendIndex(0)
    setView('weekends')
  }
  const openWeekend = (index: number) => {
    const weekend = weekends[index]
    if (!weekend) return
    document.body.focus()
    setWeekendIndex(index)
    setSessionIndex(0)
    setMeetingKey(weekend.meetingKey)
    setView('sessions')
  }
  const goBack = () => {
    document.body.focus()
    setView(current => 
      current === 'sessions' ? 'weekends' : 
      current === 'team-detail' ? 'roster' : 
      infoMenuOptions.includes(current as any) ? 'info-menu' :
      'main'
    )
  }

  useEffect(() => {
    document.body.tabIndex = -1
    document.body.focus()
    const off = deskthing.on('dashboard', event => {
      const serverTime = Date.parse(event.payload.serverTime)
      if (Number.isFinite(serverTime)) {
        clockAnchor.current = { serverTime, receivedAt: performance.now() }
        setNow(serverTime)
      }
      setData(event.payload)
    })
    const request = setTimeout(() => deskthing.send({ type: 'get', request: 'dashboard' }), 500)
    const clock = setInterval(() => {
      const anchor = clockAnchor.current
      setNow(anchor ? syncedTime(anchor.serverTime, anchor.receivedAt, performance.now()) : Date.now())
    }, 1000)
    return () => { off(); clearTimeout(request); clearInterval(clock) }
  }, [])

  useEffect(() => {
    const overrides = view !== 'main' ? ['Enter', 'Escape', 'wheel', 'ArrowUp', 'ArrowDown', 'Digit1', 'Digit2', 'Digit3', 'Digit4'] : ['Enter', 'Digit1', 'Digit2', 'Digit3', 'Digit4']
    deskthing.overrideKeys(overrides)
    const moveSelection = (delta: number) => {
      if (view === 'weekends') {
        const update = (index: number) => Math.max(0, Math.min(Math.max(0, listLength - 1), index + delta))
        setWeekendIndex(update)
      } else if (view === 'sessions') {
        const update = (index: number) => Math.max(0, Math.min(Math.max(0, listLength - 1), index + delta))
        setSessionIndex(update)
      } else if (view === 'drivers' || view === 'teams' || view === 'roster') {
        const update = (index: number) => Math.max(0, Math.min(Math.max(0, listLength - 1), index + delta))
        setStatsIndex(update)
      } else if (view === 'info-menu') {
        setInfoMenuIndex(index => Math.max(0, Math.min(infoMenuOptions.length - 1, index + delta)))
      }
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) return
      if (event.code === 'Digit1' || event.code === 'Digit2' || event.code === 'Digit3' || event.code === 'Digit4') {
        event.preventDefault()
        if (!celebrate) {
          if (event.code === 'Digit4') openInfoMenu()
          else openStats(event.code === 'Digit1' ? 'drivers' : event.code === 'Digit2' ? 'teams' : 'roster')
        }
        return
      }
      if (event.code === 'Enter' && event.target instanceof HTMLButtonElement) return
      if (event.code === 'Enter' && !celebrate) {
        event.preventDefault()
        if (view === 'main') {
          openWeekends()
        } else if (view === 'weekends') {
          openWeekend(weekendIndex)
        } else if (view === 'roster') {
          openTeam(statsIndex)
        } else if (view === 'info-menu') {
          selectInfoOption()
        }
      } else if (event.code === 'Escape' && view !== 'main') {
        event.preventDefault()
        goBack()
      } else if (view !== 'main' && (event.code === 'ArrowDown' || event.code === 'ArrowUp')) {
        event.preventDefault()
        if (view === 'team-detail' && listRef.current) listRef.current.scrollTop += event.code === 'ArrowDown' ? 80 : -80
        else moveSelection(event.code === 'ArrowDown' ? 1 : -1)
      }
    }
    const onWheel = (event: WheelEvent) => {
      if (view === 'main') return
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
      if (!delta) return
      event.preventDefault()
      if (view === 'team-detail' && listRef.current) listRef.current.scrollTop += delta > 0 ? 80 : -80
      else moveSelection(delta > 0 ? 1 : -1)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('wheel', onWheel)
      deskthing.restoreKeys(overrides)
    }
  }, [view, data?.schedule, data?.roster, celebrate, weekendIndex, statsIndex, listLength])

  useEffect(() => {
    setWeekendIndex(index => Math.min(index, Math.max(0, weekends.length - 1)))
    setSessionIndex(index => Math.min(index, Math.max(0, (activeWeekend?.sessions.length || 0) - 1)))
  }, [weekends.length, activeWeekend?.sessions.length])

  useEffect(() => {
    if (view === 'drivers' || view === 'teams' || view === 'roster') {
      setStatsIndex(index => Math.min(index, Math.max(0, listLength - 1)))
    }
  }, [listLength, view])

  useEffect(() => {
    if (view !== 'main') listRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [selectedIndex, view])

  useEffect(() => {
    const key = data?.winner && data.session?.session_key
    if (key && celebrated.current !== key) {
      celebrated.current = key
      setCelebrate(true)
    }
  }, [data?.winner, data?.session?.session_key])

  useEffect(() => {
    if (!celebrate) return
    const timeout = setTimeout(() => setCelebrate(false), 20000)
    return () => clearTimeout(timeout)
  }, [celebrate])

  if (!data) return <main className="loading">LIGHTS OUT <span>Loading race data...</span></main>
  const session = data.session
  const target = session?.date_start
  const clock = target ? countdown(target, now) : null
  const winnerColor = data.winner?.team_colour && /^[0-9a-f]{6}$/i.test(data.winner.team_colour) ? `#${data.winner.team_colour}` : '#e82e3b'

  return <main className="app">
    <header>
      <div className="brand"><img className="brand-mark" src={appImage} alt="" /><span>RACE <b>WEEKEND</b></span></div>
      <nav className="quick-nav" aria-label="Championship and teams">
        <button onClick={() => openStats('drivers')} aria-label="Driver championship standings" aria-current={view === 'drivers' ? 'page' : undefined}>1 DRIVERS</button>
        <button onClick={() => openStats('teams')} aria-label="Team championship standings" aria-current={view === 'teams' ? 'page' : undefined}>2 STANDINGS</button>
        <button onClick={() => openStats('roster')} aria-label="Team roster" aria-current={view === 'roster' || view === 'team-detail' ? 'page' : undefined}>3 TEAMS</button>
        <button onClick={openInfoMenu} aria-label="Info menu" aria-current={view === 'info-menu' || infoMenuOptions.includes(view as any) ? 'page' : undefined}>4 INFO</button>
      </nav>
      <div className="header-right"><span className={`live-dot ${data.mode === 'live' ? 'on' : ''}`} />{data.mode === 'live' ? 'LIVE SESSION' : data.mode === 'finished' ? 'CLASSIFICATION' : 'RACE CALENDAR'}</div>
    </header>
    {data.error && <div className="error" role="alert">{data.error}</div>}
    {view === 'team-detail' ? <section className="schedule-screen">
      <div className="schedule-heading"><div><div className="eyebrow"><span /> TEAM PROFILE</div><h1>{rosterTeam?.name || 'TEAM UNAVAILABLE'}</h1></div><button onClick={goBack}>← TEAMS</button></div>
      <p className="schedule-help">TURN TO SCROLL · BACK TO TEAMS</p>
      <div className="schedule-list profile-content" ref={listRef} role="region" aria-label="Team and driver profile" tabIndex={0}>
        {rosterTeam ? <>
          <div className="profile-block"><h2>TEAM</h2>
            <p><b>2026 base:</b> {profile ? teamBase(profile.id) || 'Unavailable' : 'Unavailable'}</p>
            <p><b>Nationality:</b> {profile?.country || 'Unavailable'}</p>
            <p><b>First season under this name:</b> {profile?.firstSeason ?? 'Unavailable'}{profile?.seasonCount ? ` · ${profile.seasonCount} seasons entered` : ''}</p>
            {profile && <p><b>Race wins:</b> {profile.raceWins} · <b>Team titles:</b> {profile.titles}</p>}
            {profile?.history.length ? <><h2>TEAM HISTORY</h2>{profile.history.map((item, index) =>
              <p key={`${item.id}-${index}`}>{historyName(item.id)} · {item.from}{item.to && item.to !== item.from ? `–${item.to}` : item.to ? '' : '–present'}</p>)}</> :
              <p>No predecessor records in this snapshot.</p>}
          </div>
          <div className="profile-block"><h2>SESSION DRIVERS</h2>
            {rosterTeam.drivers.map(driver => {
              const details = driverProfile(driver)
              return <div className="profile-driver" key={driver.driver_number}><h3>#{driver.driver_number} {driver.full_name}</h3>
                {details ? <>
                  <p><b>Nationality:</b> {details.nationality || 'Unavailable'} · <b>Born:</b> {details.born || 'Unavailable'}{details.birthplace ? `, ${details.birthplace}` : ''}</p>
                  <p><b>First race season:</b> {details.firstSeason ?? 'Unavailable'}{details.seasonCount ? ` · ${details.seasonCount} seasons entered` : ''}</p>
                  <p><b>Race starts:</b> {details.raceStarts} · <b>Wins:</b> {details.raceWins} · <b>Titles:</b> {details.titles}</p>
                </> : <p>Driver history unavailable in this snapshot.</p>}
              </div>
            })}
          </div>
          <div className="profile-credit">HISTORICAL DATA: F1DB v2026.23.0 · CC BY 4.0 · BASES AS OF 2026</div>
        </> : <div className="no-data">This team is no longer in the latest session roster.</div>}
      </div>
    </section> : view === 'info-menu' ? <section className="schedule-screen">
      <div className="schedule-heading"><div><div className="eyebrow"><span /> INFORMATION</div><h1>SELECT OPTION</h1></div><button onClick={goBack}>← BACK</button></div>
      <p className="schedule-help">TURN TO BROWSE · PRESS WHEEL TO SELECT · BACK TO RETURN</p>
      <div className="schedule-list" ref={listRef} role="region" aria-label="Info menu options" tabIndex={0}>
        {infoMenuOptions.map((option, index) => <button
          className="schedule-row"
          key={option}
          aria-current={index === infoMenuIndex ? 'true' : undefined}
          onClick={() => { setInfoMenuIndex(index); selectInfoOption(); }}
        >
          <div className="schedule-event"><strong>{option.toUpperCase().replace(/-/g, ' ')}</strong></div>
        </button>)}
      </div>
    </section> : view === 'track-info' ? <section className="schedule-screen">
      <div className="schedule-heading"><div><div className="eyebrow"><span /> TRACK INFORMATION</div><h1>{activeWeekend?.name || 'TRACK UNAVAILABLE'}</h1></div><button onClick={goBack}>← BACK</button></div>
      <p className="schedule-help">TURN TO SCROLL · BACK TO INFO MENU</p>
      <div className="schedule-list profile-content" ref={listRef} role="region" aria-label="Track information" tabIndex={0}>
        {activeWeekend ? <>
          <div className="profile-block"><h2>CIRCUIT</h2>
            <p><b>Location:</b> {activeWeekend.location}</p>
            <p><b>Lap distance:</b> Data unavailable</p>
            <p><b>Number of laps:</b> Data unavailable</p>
          </div>
          <div className="profile-block"><h2>RECORDS</h2>
            <p><b>Fastest lap:</b> Data unavailable</p>
            <p><b>Fastest race lap:</b> Data unavailable</p>
            <p><b>Pit stop record:</b> Data unavailable</p>
          </div>
          <div className="profile-block"><h2>HISTORY</h2>
            <p>Circuit history data unavailable in this snapshot.</p>
          </div>
        </> : <div className="no-data">Track information unavailable.</div>}
      </div>
    </section> : view === 'live-updates' ? <section className="schedule-screen">
      <div className="schedule-heading"><div><div className="eyebrow"><span /> LIVE UPDATES</div><h1>{data.mode === 'live' ? 'SESSION IN PROGRESS' : 'NO ACTIVE SESSION'}</h1></div><button onClick={goBack}>← BACK</button></div>
      <p className="schedule-help">PRESS WHEEL TO RETURN</p>
      <div className="schedule-list profile-content" ref={listRef} role="region" aria-label="Live updates" tabIndex={0}>
        {data.mode === 'live' ? <>
          <div className="profile-block"><h2>{session?.session_name || 'SESSION'}</h2>
            <p><b>Status:</b> {data.status || 'Unknown'}</p>
            <p><b>Lap:</b> {data.lap ?? '—'}</p>
            {data.weather && <p><b>Weather:</b> {data.weather.rainfall ? 'RAIN' : 'DRY'} · Air {data.weather.air_temperature}°C</p>}
          </div>
        </> : <>
          <div className="profile-block"><h2>NO ACTIVE SESSION</h2>
            <p>Live updates are only available during active race sessions.</p>
            {activeWeekend && <p><b>Next session:</b> {activeWeekend.name}</p>}
          </div>
        </>}
      </div>
    </section> : view === 'weather' ? <section className="schedule-screen">
      <div className="schedule-heading"><div><div className="eyebrow"><span /> WEATHER</div><h1>{activeWeekend?.location || 'WEATHER UNAVAILABLE'}</h1></div><button onClick={goBack}>← BACK</button></div>
      <p className="schedule-help">TURN TO SCROLL · BACK TO INFO MENU</p>
      <div className="schedule-list profile-content" ref={listRef} role="region" aria-label="Weather information" tabIndex={0}>
        {data.weather ? <>
          <div className="profile-block"><h2>CURRENT CONDITIONS</h2>
            <p><b>Air temperature:</b> {data.weather.air_temperature}°C</p>
            <p><b>Track temperature:</b> {data.weather.track_temperature}°C</p>
            <p><b>Conditions:</b> {data.weather.rainfall ? 'RAIN' : 'DRY'}</p>
          </div>
        </> : <>
          <div className="profile-block"><h2>WEATHER DATA UNAVAILABLE</h2>
            <p>Weather information is only available during active sessions.</p>
            {activeWeekend && <p><b>Location:</b> {activeWeekend.location}</p>}
          </div>
        </>}
      </div>
    </section> : view === 'drivers' || view === 'teams' || view === 'roster' ? <section className="schedule-screen">
      <div className="schedule-heading">
        <div><div className="eyebrow"><span /> {view === 'roster' ? 'TEAM ROSTER' : 'CHAMPIONSHIP'}</div>
          <h1>{view === 'drivers' ? 'DRIVER STANDINGS' : view === 'teams' ? 'TEAM STANDINGS' : 'TEAMS & DRIVERS'}</h1></div>
        <button onClick={goBack}>← BACK</button>
      </div>
      <p className="schedule-help">{view === 'roster' ?
        data.roster ? `${data.roster.year} · ${data.roster.sessionName}` : 'LATEST AVAILABLE SESSION' :
        data.championship ? `${data.championship.year} · ${data.championship.sessionName} · ${data.championshipError ? 'LAST UPDATE' : 'LATEST RACE'}` : 'CHAMPIONSHIP STANDINGS'}
        {view === 'roster' ? ' · TURN TO BROWSE · PRESS WHEEL TO OPEN' : ' · TURN TO SCROLL · BACK TO RETURN'}
      </p>
      {(view === 'roster' ? data.rosterError : data.championshipError) && <div className="stats-error" role="alert">
        {view === 'roster' ? data.rosterError : data.championshipError}
      </div>}
      <div className="schedule-list" ref={listRef} role="region" aria-label={view === 'drivers' ? 'Driver championship standings' : view === 'teams' ? 'Team championship standings' : 'Teams and drivers'} tabIndex={0}>
        {view === 'drivers' ? data.championship?.drivers.length ? data.championship.drivers.map((row, index) =>
          <div className="stats-row" key={row.driver_number} aria-current={index === statsIndex ? 'true' : undefined}>
            <strong className="stats-position" data-place={row.position_current}>{row.position_current}</strong>
            <div className="stats-name"><strong>{row.driver?.full_name || `Driver #${row.driver_number}`}</strong><span>{row.driver?.team_name || `#${row.driver_number}`}</span></div>
            <strong className="stats-points">{row.points_current} <small>PTS</small></strong>
          </div>) : <div className="no-data">{data.championshipError || 'Loading championship standings...'}</div> :
          view === 'teams' ? data.championship?.teams.length ? data.championship.teams.map((team, index) =>
            <div className="stats-row" key={team.team_name} aria-current={index === statsIndex ? 'true' : undefined}>
              <strong className="stats-position">{team.position_current}</strong><div className="stats-name"><strong>{team.team_name}</strong></div>
              <strong className="stats-points">{team.points_current} <small>PTS</small></strong>
            </div>) : <div className="no-data">{data.championshipError || 'Loading championship standings...'}</div> :
            data.roster?.teams.length ? data.roster.teams.map((team, index) =>
              <button className="stats-row roster-row" key={team.name} aria-current={index === statsIndex ? 'true' : undefined} onClick={() => openTeam(index)}>
                <span className="team-line" style={{ backgroundColor: /^[0-9a-f]{6}$/i.test(team.colour || '') ? `#${team.colour}` : '#777' }} />
                <div className="stats-name"><strong>{team.name}</strong><div className="roster-drivers">{team.drivers.map(driver => <span key={driver.driver_number}>{driver.full_name}</span>)}</div></div>
                <span aria-hidden="true">›</span>
              </button>) : <div className="no-data">{data.rosterError || 'Loading team roster...'}</div>}
      </div>
    </section> : view === 'weekends' ? <section className="schedule-screen">
      <div className="schedule-heading"><div><div className="eyebrow"><span /> CALENDAR</div><h1>UPCOMING WEEKENDS</h1></div><button onClick={goBack}>← BACK</button></div>
      <p className="schedule-help">TURN TO BROWSE · PRESS WHEEL TO OPEN · BACK TO RETURN</p>
      <div className="schedule-list" ref={listRef} role="region" aria-label="Upcoming weekends" tabIndex={0}>
        {weekends.length ? weekends.map((weekend, index) => <button
          className="weekend-row"
          key={weekend.meetingKey}
          aria-current={index === weekendIndex ? 'true' : undefined}
          onClick={() => openWeekend(index)}
        >
          <TrackMap circuitKey={weekend.circuitKey} name={weekend.name} />
          <div className="schedule-event"><strong>{weekend.name}</strong><span>{weekend.location} · {weekend.sessions.length} sessions</span></div>
          <span className="weekend-date">{weekend.sessions[0].localTime}</span>
          <span aria-hidden="true">›</span>
        </button>) : <div className="no-data">No upcoming weekends available.</div>}
      </div>
      <div className="map-credit">CIRCUIT MAPS © JULES ROY · CC BY 4.0</div>
    </section> : view === 'sessions' ? <section className="schedule-screen">
      <div className="schedule-heading"><div><div className="eyebrow"><span /> SESSIONS</div><h1>{activeWeekend?.name || 'WEEKEND UNAVAILABLE'}</h1></div><button onClick={goBack}>← WEEKENDS</button></div>
      <p className="schedule-help">TURN TO BROWSE · PRESS BACK FOR WEEKENDS</p>
      <div className="sessions-layout">
        <div className="schedule-list" ref={listRef} role="region" aria-label="Weekend sessions" tabIndex={0}>
          {activeWeekend?.sessions.length ? activeWeekend.sessions.map((entry, index) => <button
            className="schedule-row"
            key={entry.session.session_key}
            aria-current={index === sessionIndex ? 'true' : undefined}
            onClick={() => setSessionIndex(index)}
          >
            <div className="schedule-event"><strong>{entry.session.session_name}</strong></div>
            <SessionTimes entry={entry} />
          </button>) : <div className="no-data">No sessions available for this weekend.</div>}
        </div>
        <aside className="session-track">
          <TrackMap circuitKey={activeWeekend?.circuitKey} name={activeWeekend?.name || 'Selected'} />
          <span>{activeWeekend?.location}</span>
          <small>MAPS © JULES ROY<br />CC BY 4.0</small>
        </aside>
      </div>
    </section> : !session ? <section className="empty"><h1>THE NEXT CHAPTER<br />IS COMING.</h1><p>{data.error || 'No upcoming race schedule is available yet.'}</p></section> :
      data.mode === 'countdown' ? <section className="countdown-screen">
        <div className="countdown-layout">
          <div className="countdown-content">
            <div className="eyebrow"><span /> NEXT SESSION</div>
            <h1><em>{session.meeting_name || session.country_name}</em></h1>
            <div className="location">{session.location} <span> / </span> {session.session_name}</div>
            {data.selectedTimes && <SessionTimes entry={data.selectedTimes} />}
            <div className="countdown">{clock?.map((value, i) => <div key={i}><strong>{value}</strong><small>{['DAYS', 'HRS', 'MIN', 'SEC'][i]}</small></div>)}</div>
          </div>
          <aside className="countdown-track"><TrackMap circuitKey={session.circuit_key} name={session.meeting_name || session.location} /><small>MAPS © JULES ROY · CC BY 4.0</small></aside>
        </div>
        <div className="footer-note"><button onClick={openWeekends}>PRESS WHEEL TO BROWSE WEEKENDS</button><span>POWERED BY OPENF1</span></div>
      </section> : <section className="race-screen">
        <div className="race-title"><div><div className="eyebrow"><span /> {session.meeting_name || session.country_name}</div><h1>{session.session_name}</h1></div><div className="lap"><small>LAP</small><strong>{data.lap ?? '—'}</strong></div></div>
        <div className="race-status">{data.status}</div>
        {data.selectedTimes && <SessionTimes entry={data.selectedTimes} />}
        <div className="table-head"><span>POS / DRIVER</span><span>GAP TO LEADER</span></div>
        <div className="standings" tabIndex={0} role="region" aria-label="Driver standings">{data.standings.length ? data.standings.map(row => <div className="standing" key={row.driver.driver_number}>
          <strong className="position">{String(row.position).padStart(2, '0')}</strong>
          <span className="team-line" style={{ backgroundColor: /^[0-9a-f]{6}$/i.test(row.driver.team_colour || '') ? `#${row.driver.team_colour}` : '#777' }} />
          <b>{row.driver.name_acronym || row.driver.full_name}</b><span className="team-name">{row.driver.team_name}</span>
          <span className="gap">{formatGap(row.gap, row.position)}</span>
        </div>) : <div className="no-data">Waiting for timing data...</div>}</div>
        <div className="race-footer"><span>{data.weather ? `AIR ${data.weather.air_temperature}°C  /  TRACK ${data.weather.track_temperature}°C  /  ${data.weather.rainfall ? 'RAIN' : 'DRY'}` : 'WEATHER UNAVAILABLE'}</span><button onClick={openWeekends}>BROWSE WEEKENDS</button>{data.winner && <button onClick={() => setCelebrate(true)}>REPLAY WINNER CELEBRATION ↗</button>}</div>
      </section>}
    {celebrate && data.winner && <div className="celebration" style={{ '--winner-color': winnerColor } as React.CSSProperties} role="region" aria-label="Race winner celebration">
      <div className="confetti" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 7) * -0.5}s` }} />)}</div>
      <div className="win-label">✦ &nbsp; GRAND PRIX WINNER &nbsp; ✦</div><div className="win-number">#{data.winner.driver_number}</div>
      <h2>{data.winner.full_name}</h2><p>{data.winner.team_name}</p><button className="dismiss" onClick={() => setCelebrate(false)}>DISMISS CELEBRATION</button>
    </div>}
  </main>
}
