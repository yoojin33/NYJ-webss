// 리액션 종류 (버튼 순서: 👍 🔥 💡)
export const REACTIONS = [
  {
    id: 'like',
    emoji: '👍',
    label: '좋아요',
    topTitle: '가장 호평받은 게시물',
    badge: '호평받은 게시물이에요',
  },
  {
    id: 'fire',
    emoji: '🔥',
    label: '핫해요',
    topTitle: '가장 핫한 게시물',
    badge: '이 게시물은 핫해요',
  },
  {
    id: 'idea',
    emoji: '💡',
    label: '유익해요',
    topTitle: '가장 유익한 게시물',
    badge: '유익한 게시물이에요',
  },
] as const

export type ReactionId = (typeof REACTIONS)[number]['id']

// 홈 순위 표시 순서이자, 개수가 같을 때 대표 이모지를 정하는 우선순위
export const RANKING_ORDER: ReactionId[] = ['fire', 'idea', 'like']

export type ReactionCounts = Record<ReactionId, number>

export interface ReactionInfo {
  counts: ReactionCounts
  mine: ReactionId[] // 지금 방문자가 누른 리액션
}

export type ReactionInfoMap = Record<string, ReactionInfo>

export function isReactionId(value: unknown): value is ReactionId {
  return typeof value === 'string' && REACTIONS.some((r) => r.id === value)
}

export function emptyCounts(): ReactionCounts {
  return { like: 0, fire: 0, idea: 0 }
}

export function getReaction(id: ReactionId) {
  return REACTIONS.find((r) => r.id === id)!
}

// 반응이 가장 많은 리액션 (없으면 null, 같으면 🔥 > 💡 > 👍 순)
export function dominantReaction(counts: ReactionCounts): ReactionId | null {
  let best: ReactionId | null = null
  for (const id of RANKING_ORDER) {
    if (counts[id] > 0 && (best === null || counts[id] > counts[best]))
      best = id
  }
  return best
}
