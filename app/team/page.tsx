import type { Metadata } from 'next'
import { PAGE_SIZE } from '@/lib/constants'
import { getItemsPage } from '@/lib/items'
import { getReactionInfo } from '@/lib/reactionInfo'
import { getVisitorId } from '@/lib/visitor'
import { itemLikeKey } from '@/lib/likeKeys'
import { parsePage } from '@/lib/pagination'
import { parseSearchQuery } from '@/lib/search'
import ItemList from '@/components/ItemList'
import AddItemButton from '@/components/AddItemButton'
import Pagination from '@/components/Pagination'
import SearchForm from '@/components/SearchForm'
import TeamSection from '@/components/TeamSection'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: '팀 프로젝트 | 내 포트폴리오' }

export default async function Page({
  searchParams,
}: {
  searchParams: { page?: string | string[]; q?: string | string[] }
}) {
  const { q, terms } = parseSearchQuery(searchParams.q)
  const { items, page, totalPages, total } = await getItemsPage(
    'team',
    parsePage(searchParams.page),
    PAGE_SIZE,
    terms,
  )
  const reactionInfo = await getReactionInfo(
    items.map((i) => itemLikeKey(i.id)),
    getVisitorId(),
  )

  return (
    <>
      <div className="page-head">
        <h1>팀 프로젝트</h1>
        <AddItemButton type="team" />
      </div>
      <p className="muted">팀원들과 함께 만든 웹페이지입니다.</p>

      <SearchForm action="/team" q={q} />
      {q && (
        <p className="muted search-note">
          “{q}” 검색 결과 {total}개
        </p>
      )}

      <ItemList
        items={items}
        deletable
        copyable
        reactable
        reactionInfo={reactionInfo}
        emptyText={q ? '검색 결과가 없습니다.' : '아직 등록된 항목이 없습니다.'}
      />
      <Pagination
        page={page}
        totalPages={totalPages}
        basePath="/team"
        query={q}
      />

      <TeamSection />
    </>
  )
}
