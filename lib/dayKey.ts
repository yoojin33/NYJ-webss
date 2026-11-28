// 한국 시간(KST) 기준 날짜 키 'YYYY-MM-DD'
const KST_OFFSET_MS = 9 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

export function kstDayKey(ms: number): string {
  return new Date(ms + KST_OFFSET_MS).toISOString().slice(0, 10)
}

export function todayAndYesterdayKeys(now: number = Date.now()) {
  return { today: kstDayKey(now), yesterday: kstDayKey(now - DAY_MS) }
}
