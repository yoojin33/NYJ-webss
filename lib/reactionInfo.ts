import dbConnect from './mongodb'
import Reaction from '@/models/Reaction'
import { getItemsByIds } from './items'
import { emptyCounts, isReactionId } from './reactions'
import { pickTopRows } from './topPicks'
import type { ReactionId, ReactionInfoMap } from './reactions'
import type { ItemView } from './constants'

// 여러 대상의 리액션 개수와 내가 누른 리액션을 한 번에 조회
export async function getReactionInfo(
  keys: string[],
  visitorId: string | null,
): Promise<ReactionInfoMap> {
  const result: ReactionInfoMap = {}
  keys.forEach((k) => {
    result[k] = { counts: emptyCounts(), mine: [] }
  })
  if (keys.length === 0) return result

  try {
    await dbConnect()

    const rows = await Reaction.aggregate<{
      _id: { key: string; reaction: string }
      count: number
    }>([
      { $match: { targetKey: { $in: keys } } },
      {
        $group: {
          _id: { key: '$targetKey', reaction: '$reaction' },
          count: { $sum: 1 },
        },
      },
    ])
    rows.forEach((r) => {
      if (result[r._id.key] && isReactionId(r._id.reaction)) {
        result[r._id.key].counts[r._id.reaction] = r.count
      }
    })

    if (visitorId) {
      const mine = await Reaction.find(
        { targetKey: { $in: keys }, visitorId },
        { targetKey: 1, reaction: 1 },
      ).lean()
      mine.forEach((m) => {
        if (result[m.targetKey] && isReactionId(m.reaction))
          result[m.targetKey].mine.push(m.reaction)
      })
    }
  } catch (err) {
    console.error('리액션 조회 실패:', err instanceof Error ? err.message : err)
  }
  return result
}

export interface TopPost {
  reaction: ReactionId
  rank: number // 1위, 2위
  item: ItemView
  count: number
}

// 리액션 종류별 상위 게시물 (이모지마다 2위까지, 반응이 없으면 비어 있음)
export async function getTopPosts(): Promise<TopPost[]> {
  try {
    await dbConnect()

    const rows = await Reaction.aggregate<{
      _id: { key: string; reaction: string }
      count: number
    }>([
      { $match: { targetKey: { $regex: '^item:' } } },
      {
        $group: {
          _id: { key: '$targetKey', reaction: '$reaction' },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1, '_id.key': -1 } }, // 개수가 같으면 더 최근 게시물이 위
      { $limit: 300 },
    ])
    if (rows.length === 0) return []

    const ids = Array.from(
      new Set(rows.map((r) => r._id.key.slice('item:'.length))),
    )
    const items = await getItemsByIds(ids)
    const byId = new Map(items.map((i) => [i.id, i]))

    return pickTopRows(rows, (id) => byId.has(id)).map((p) => ({
      reaction: p.reaction,
      rank: p.rank,
      item: byId.get(p.key.slice('item:'.length))!,
      count: p.count,
    }))
  } catch (err) {
    console.error(
      '인기 게시물 조회 실패:',
      err instanceof Error ? err.message : err,
    )
    return []
  }
}
