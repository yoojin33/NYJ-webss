export const NEW_DAYS = 7

const DAY_MS = 24 * 60 * 60 * 1000

export function daysSince(
  createdAt: string,
  now: number = Date.now(),
): number | null {
  const time = new Date(createdAt).getTime()
  if (!createdAt || Number.isNaN(time)) return null
  return Math.max(0, Math.floor((now - time) / DAY_MS))
}

// 7일이 지났으면 null (배지 없음)
export function newBadgeText(
  createdAt: string,
  now: number = Date.now(),
): string | null {
  const days = daysSince(createdAt, now)
  if (days === null || days >= NEW_DAYS) return null
  return days === 0 ? 'NEW' : `NEW · ${days}일 전`
}
