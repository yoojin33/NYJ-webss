import crypto from 'crypto'
import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Visit from '@/models/Visit'
import { getVisitStats } from '@/lib/visits'
import { kstDayKey } from '@/lib/dayKey'
import { getVisitorId, setVisitorCookie } from '@/lib/visitor'
import { hashClientIp, isDuplicateKeyError } from '@/lib/clientKey'

const MAX_NEW_VISITS_PER_HOUR = 20 // 같은 IP에서 1시간에 새로 셀 수 있는 방문 수

// 방문 기록 (같은 방문자는 하루에 한 번만 집계) 후 오늘/어제 방문자 수를 돌려줌
export async function POST(request: Request) {
  await dbConnect()
  const now = Date.now()
  const day = kstDayKey(now)

  let visitorId = getVisitorId()
  const isNewVisitor = !visitorId
  if (!visitorId) visitorId = crypto.randomUUID()

  if (!(await Visit.exists({ day, visitorId }))) {
    const ipHash = hashClientIp(request)
    const recent = await Visit.countDocuments({
      ipHash,
      createdAt: { $gt: new Date(now - 60 * 60 * 1000) },
    })
    if (recent < MAX_NEW_VISITS_PER_HOUR) {
      try {
        await Visit.create({ day, visitorId, ipHash })
      } catch (err) {
        if (!isDuplicateKeyError(err)) throw err // 동시에 들어온 경우는 무시
      }
    }
  }

  const response = NextResponse.json(await getVisitStats(now))
  if (isNewVisitor) setVisitorCookie(response, visitorId)
  return response
}
