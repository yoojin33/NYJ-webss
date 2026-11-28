import { TYPE_LABELS } from '@/lib/constants'
import type { ItemView } from '@/lib/constants'
import { dominantReaction, getReaction } from '@/lib/reactions'
import type { ReactionInfoMap } from '@/lib/reactions'
import { itemLikeKey } from '@/lib/likeKeys'
import { newBadgeText } from '@/lib/newPost'
import CopyLinkButton from './CopyLinkButton'
import DeleteItemButton from './DeleteItemButton'
import EditItemButton from './EditItemButton'
import ReactionBar from './ReactionBar'

interface ItemListProps {
  items: ItemView[]
  emptyText?: string
  deletable?: boolean // true 이면 수정·삭제 버튼 표시
  copyable?: boolean // true 이면 첨부된 링크 복사(🔗) 버튼 표시
  reactionInfo?: ReactionInfoMap // 넘겨주면 대표 이모지 배지를 표시
  reactable?: boolean // true 이면 👍🔥💡 버튼 표시 (reactionInfo 필요)
}

export default function ItemList({
  items,
  emptyText = '아직 등록된 항목이 없습니다.',
  deletable = false,
  copyable = false,
  reactionInfo,
  reactable = false,
}: ItemListProps) {
  if (!items.length) return <p className="muted empty">{emptyText}</p>

  const now = Date.now()

  return (
    <ul className="list">
      {items.map((item) => {
        const key = itemLikeKey(item.id)
        const info = reactionInfo?.[key]
        const top = info ? dominantReaction(info.counts) : null
        const topReaction = top ? getReaction(top) : null
        const hasLinks = Boolean(item.sourceUrl || item.pageUrl)
        const copyUrl = item.pageUrl || item.sourceUrl // 페이지 링크 우선, 없으면 소스코드 링크
        const newText = newBadgeText(item.createdAt, now)
        const showReactions = reactable && Boolean(info)
        const showCopy = copyable && Boolean(copyUrl)

        return (
          <li key={item.id} data-type={item.type}>
            <span className="badge">{TYPE_LABELS[item.type]}</span>
            {newText && <span className="new-badge">{newText}</span>}
            <div className="title-row">
              <span className="title">{item.title}</span>
              {topReaction && (
                <span className="react-badge">
                  {topReaction.emoji} {topReaction.badge}
                </span>
              )}
            </div>
            {item.description && <p>{item.description}</p>}
            <div>
              {item.tags.map((t) => (
                <span className="tag" key={t}>
                  {t}
                </span>
              ))}
            </div>

            {(hasLinks || showReactions || showCopy) && (
              <div className="card-row">
                {hasLinks ? (
                  <div className="btns">
                    {item.sourceUrl && (
                      <a
                        className="btn"
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        소스코드
                      </a>
                    )}
                    {item.pageUrl && (
                      <a
                        className="btn primary"
                        href={item.pageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        페이지 보기 ↗
                      </a>
                    )}
                  </div>
                ) : (
                  <span />
                )}
                {(showReactions || showCopy) && (
                  <div className="card-side">
                    {showReactions && info && (
                      <ReactionBar
                        targetKey={key}
                        initialCounts={info.counts}
                        initialMine={info.mine}
                      />
                    )}
                    {showCopy && copyUrl && <CopyLinkButton url={copyUrl} />}
                  </div>
                )}
              </div>
            )}

            {deletable && (
              <div className="item-foot">
                <div className="foot-actions">
                  <EditItemButton item={item} />
                  <DeleteItemButton id={item.id} />
                </div>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
