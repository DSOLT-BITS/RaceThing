export function countdown(target: string, now: number): string[] {
  const seconds = Math.max(0, Math.floor((Date.parse(target) - now) / 1000))
  return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2, '0'))
}

export function syncedTime(serverTime: number, receivedAt: number, now: number): number {
  return serverTime + Math.max(0, now - receivedAt)
}
