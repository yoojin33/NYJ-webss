import { getRecentItems } from '@/lib/items'
import { NEW_DAYS } from '@/lib/newPost'
import ItemList from './ItemList'

// 홈의 "새 글": 올린 지 7일 이내인 게시물만 (7일이 지나면 자동으로 빠짐)
export default async function NewPosts() {
  const items = await getRecentItems(NEW_DAYS, 5)

  return (
    <>
      <h2>새 글</h2>
      <ItemList
        items={items}
        emptyText={`최근 ${NEW_DAYS}일 안에 올라온 새 글이 없습니다.`}
      />
    </>
  )
}
