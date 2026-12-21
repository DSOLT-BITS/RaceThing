export interface Session {
  session_key: number
  meeting_key: number
  session_name: string
  session_type: string
  date_start: string
  date_end: string
  country_name: string
  location: string
  circuit_key?: number
  meeting_name?: string
  is_cancelled?: boolean
}

export interface ScheduleEntry {
  session: Session
  trackTime: string | null
  localTime: string
}

export interface Driver {
  driver_number: number
  full_name: string
  name_acronym: string
  team_name: string
  team_colour: string
}

export interface Standing {
  driver: Driver
  position: number
  gap: number | string | null
}

export interface ChampionshipDriver {
  driver_number: number
  position_current: number
  points_current: number
  driver?: Driver
}

export interface ChampionshipTeam {
  team_name: string
  position_current: number
  points_current: number
}

export interface Championship {
  year: number
  sessionName: string
  drivers: ChampionshipDriver[]
  teams: ChampionshipTeam[]
  updatedAt: string
}

export interface TeamRoster {
  year: number
  sessionName: string
  teams: { name: string; colour: string; drivers: Driver[] }[]
}

export interface Dashboard {
  session: Session | null
  schedule: ScheduleEntry[]
  selectedTimes: ScheduleEntry | null
  weekendStart: string | null
  mode: 'countdown' | 'live' | 'finished'
  standings: Standing[]
  lap: number | null
  weather: { air_temperature: number; track_temperature: number; rainfall: number } | null
  status: string
  winner: Driver | null
  updatedAt: string
  serverTime: string
  error: string | null
  championship: Championship | null
  championshipError: string | null
  roster: TeamRoster | null
  rosterError: string | null
}
