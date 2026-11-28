import crypto from 'crypto'
import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Reaction from '@/models/Reaction'
import Item from '@/models/Item'
import { parseLikeKey, itemLikeKey, PROJECT_LIKE_KEY } from '@/lib/likeKeys'
import { emptyCounts, isReactionId } from '@/lib/reactions'
import type { ReactionId } from '@/lib/reactions'
import { getVisitorId, setVisitorCookie } from '@/lib/visitor'
import { hashClientIp, isDuplicateKeyError } from '@/lib/clientKey'

const MAX_NEW_REACTIONS_PER_MINUTE = 30 // 같은 IP에서 1분에 새로 누를 수 있는 리액션 수

// 해당 대상의 리액션 개수 + 내가 누른 리액션
async function summarize(targetKey: string, visitorId: string) {
  const rows = await Reaction.aggregate<{ _id: string; count: number }>([
    { $match: { targetKey } },
    { $group: { _id: '$reaction', count: { $sum: 1 } } },
  ])
  const counts = emptyCounts()
  rows.forEach((r) => {
    if (isReactionId(r._id)) counts[r._id] = r.count
  })
  const mineDocs = await Reaction.find(
    { targetKey, visitorId },
    { reaction: 1 },
  ).lean()
  const mine = mineDocs.map((m) => m.reaction).filter(isReactionId)
  return { counts, mine }
}

// 리액션 토글: 안 눌렀으면 누르고, 이미 눌렀으면 취소 (👍🔥💡 중복 선택 가능)
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'JSON 형식이 아닙니다.' },
      { status: 400 },
    )
  }
  const data =
    body && typeof body === 'object' ? (body as Record<string, unknown>) : {}

  const target = parseLikeKey(data.targetKey)
  const reaction: ReactionId | null = isReactionId(data.reaction)
    ? data.reaction
    : null
  if (!target || !reaction) {
    return NextResponse.json({ error: '잘못된 요청입니다.' }, { status: 400 })
  }
  const targetKey =
    target.kind === 'project' ? PROJECT_LIKE_KEY : itemLikeKey(target.id)

  await dbConnect()

  if (target.kind === 'item' && !(await Item.exists({ _id: target.id }))) {
    return NextResponse.json(
      { error: '게시물을 찾을 수 없습니다.' },
      { status: 404 },
    )
  }

  let visitorId = getVisitorId()
  const isNewVisitor = !visitorId
  if (!visitorId) visitorId = crypto.randomUUID()

  const existing = await Reaction.findOne(
    { targetKey, visitorId, reaction },
    { _id: 1 },
  ).lean()
  if (existing) {
    await Reaction.deleteOne({ _id: existing._id })
  } else {
    const ipHash = hashClientIp(request)
    const recent = await Reaction.countDocuments({
      ipHash,
      createdAt: { $gt: new Date(Date.now() - 60 * 1000) },
    })
    if (recent >= MAX_NEW_REACTIONS_PER_MINUTE) {
      return NextResponse.json(
        { error: '요청이 너무 많습니다. 잠시 후 다시 시도하세요.' },
        { status: 429 },
      )
    }
    try {
      await Reaction.create({ targetKey, visitorId, reaction, ipHash })
    } catch (err) {
      if (!isDuplicateKeyError(err)) throw err // 더블클릭 등으로 동시에 들어온 경우
    }
  }

  const response = NextResponse.json(await summarize(targetKey, visitorId))
  if (isNewVisitor) setVisitorCookie(response, visitorId)
  return response
}
