import type { ScheduleEntry } from './types'

export interface Weekend {
  meetingKey: number
  name: string
  location: string
  circuitKey?: number
  sessions: ScheduleEntry[]
}

export function groupWeekends(schedule: ScheduleEntry[]): Weekend[] {
  const grouped = new Map<number, Weekend>()
  for (const entry of schedule) {
    const session = entry.session
    let weekend = grouped.get(session.meeting_key)
    if (!weekend) {
      weekend = {
        meetingKey: session.meeting_key,
        name: session.meeting_name || session.country_name,
        location: session.location,
        circuitKey: session.circuit_key,
        sessions: [],
      }
      grouped.set(session.meeting_key, weekend)
    }
    weekend.sessions.push(entry)
  }
  return Array.from(grouped.values())
}
