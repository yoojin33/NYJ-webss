import { getTopPosts, getReactionInfo } from '@/lib/reactionInfo'
import { REACTIONS, RANKING_ORDER, getReaction } from '@/lib/reactions'
import { itemLikeKey } from '@/lib/likeKeys'
import PopularPosts from './PopularPosts'
import PopularTabs from './PopularTabs'
import type { PopularTab } from './PopularTabs'

// 홈의 "가장 인기 있는 게시물"
//  - 🔥 가장 핫한 / 💡 가장 유익한 / 👍 가장 호평받은 게시물 버튼 (항상 표시, 첫 번째가 기본)
//  - 버튼마다 1위, 2위를 보여주고, 반응이 없으면 안내 문구를 보여줌
export default async function PopularSection() {
  const tops = await getTopPosts()
  const info = await getReactionInfo(
    tops.map((t) => itemLikeKey(t.item.id)),
    null,
  )

  const tabs: PopularTab[] = RANKING_ORDER.map((id) => {
    const r = getReaction(id)
    const list = tops.filter((t) => t.reaction === id)
    return {
      id,
      label: `${r.emoji} ${r.topTitle}`,
      content:
        list.length > 0 ? (
          <PopularPosts tops={list} info={info} />
        ) : (
          <p className="muted empty">
            {REACTIONS.find((x) => x.id === id)?.emoji} 이모지를 누른 게시물이
            없습니다.
          </p>
        ),
    }
  })

  return (
    <section>
      <h2>가장 인기 있는 게시물</h2>
      <PopularTabs tabs={tabs} />
    </section>
  )
}
