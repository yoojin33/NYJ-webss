import { RANKING_ORDER } from './reactions'
import type { ReactionId } from './reactions'

export const TOP_PER_REACTION = 2 // 이모지마다 2위까지

export interface ReactionRow {
  _id: { key: string; reaction: string }
  count: number
}

export interface TopPick {
  reaction: ReactionId
  key: string // item:<게시물 ID>
  count: number
  rank: number // 1, 2
}

// rows 는 개수가 많은 순으로 정렬된 상태여야 함. 존재하지 않는 게시물은 건너뜀
export function pickTopRows(
  rows: ReactionRow[],
  exists: (itemId: string) => boolean,
  perReaction: number = TOP_PER_REACTION,
): TopPick[] {
  const picks: TopPick[] = []
  for (const reaction of RANKING_ORDER) {
    rows
      .filter(
        (r) =>
          r._id.reaction === reaction &&
          exists(r._id.key.slice('item:'.length)),
      )
      .slice(0, perReaction)
      .forEach((r, i) =>
        picks.push({ reaction, key: r._id.key, count: r.count, rank: i + 1 }),
      )
  }
  return picks
}
