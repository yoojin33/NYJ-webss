import dbConnect from './mongodb'
import Visit from '@/models/Visit'
import { todayAndYesterdayKeys } from './dayKey'

export interface VisitStats {
  today: number
  yesterday: number
}

export async function getVisitStats(
  now: number = Date.now(),
): Promise<VisitStats> {
  try {
    await dbConnect()
    const keys = todayAndYesterdayKeys(now)
    const [today, yesterday] = await Promise.all([
      Visit.countDocuments({ day: keys.today }),
      Visit.countDocuments({ day: keys.yesterday }),
    ])
    return { today, yesterday }
  } catch (err) {
    console.error(
      '방문자 수 조회 실패:',
      err instanceof Error ? err.message : err,
    )
    return { today: 0, yesterday: 0 }
  }
}
