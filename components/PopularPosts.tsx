import type { ReactionInfoMap } from '@/lib/reactions'
import { getReaction } from '@/lib/reactions'
import type { TopPost } from '@/lib/reactionInfo'
import ItemList from './ItemList'

interface PopularPostsProps {
  tops: TopPost[] // 한 이모지의 1위, 2위 게시물
  info: ReactionInfoMap // 대표 이모지 배지에 쓸 리액션 개수
}

export default function PopularPosts({ tops, info }: PopularPostsProps) {
  return (
    <>
      {tops.map((t) => {
        const r = getReaction(t.reaction)
        return (
          <div className="popular-block" key={`${t.reaction}-${t.rank}`}>
            <div className="rank-label">
              <span className="rank-no">{t.rank}위</span>
              <span className="popular-count">
                {r.emoji} {t.count}
              </span>
            </div>
            <ItemList items={[t.item]} reactionInfo={info} />
          </div>
        )
      })}
    </>
  )
}
