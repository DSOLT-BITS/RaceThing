import type { ScheduleEntry, Session } from '../src/types'

// Circuit IDs are provided by OpenF1. Unknown circuits are left unlabelled.
const circuitTimeZones: Record<number, string> = {
  2: 'Europe/London', 4: 'Europe/Budapest', 7: 'Europe/Brussels', 9: 'America/Chicago',
  10: 'Australia/Melbourne', 12: 'Asia/Kuala_Lumpur', 14: 'America/Sao_Paulo',
  15: 'Europe/Madrid', 19: 'Europe/Vienna', 22: 'Europe/Monaco', 23: 'America/Toronto',
  39: 'Europe/Rome', 46: 'Asia/Tokyo', 49: 'Asia/Shanghai', 55: 'Europe/Amsterdam',
  59: 'Europe/Istanbul', 61: 'Asia/Singapore', 63: 'Asia/Bahrain', 65: 'America/Mexico_City',
  70: 'Asia/Dubai', 144: 'Asia/Baku', 147: 'Europe/Lisbon', 149: 'Asia/Riyadh',
  150: 'Asia/Qatar', 151: 'America/New_York', 152: 'America/Los_Angeles', 153: 'Europe/Madrid',
}

function formatTime(date: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone, month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  }).format(new Date(date))
}

export function makeSchedule(sessions: Session[], now: number, localZone: string): ScheduleEntry[] {
  const valid = sessions.filter(session => !session.is_cancelled && Number.isFinite(Date.parse(session.date_start)) && Number.isFinite(Date.parse(session.date_end)))
  const upcomingMeetings = new Set(valid.filter(session => Date.parse(session.date_end) >= now).map(session => session.meeting_key))
  return valid
    .filter(session => upcomingMeetings.has(session.meeting_key))
    .sort((a, b) => Date.parse(a.date_start) - Date.parse(b.date_start))
    .map(session => makeScheduleEntry(session, localZone))
}

export function makeScheduleEntry(session: Session, localZone: string): ScheduleEntry {
  const zone = session.circuit_key == null ? undefined : circuitTimeZones[session.circuit_key]
  return {
    session,
    trackTime: zone ? formatTime(session.date_start, zone) : null,
    localTime: formatTime(session.date_start, localZone),
  }
}
