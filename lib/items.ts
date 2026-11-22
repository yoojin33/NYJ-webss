import dbConnect from './mongodb'
import Item from '@/models/Item'
import { PAGE_SIZE } from './constants'
import type { ItemType, ItemView } from './constants'

interface ItemDoc {
  _id: unknown
  type: ItemType
  title: string
  description?: string
  sourceUrl?: string
  pageUrl?: string
  tags?: string[]
  createdAt?: Date
}

export function toView(doc: ItemDoc): ItemView {
  return {
    id: String(doc._id),
    type: doc.type,
    title: doc.title,
    description: doc.description ?? '',
    sourceUrl: doc.sourceUrl ?? '',
    pageUrl: doc.pageUrl ?? '',
    tags: doc.tags ?? [],
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : '',
  }
}

const SORT = { createdAt: -1, _id: -1 } as const

export async function getItems(
  type?: ItemType | null,
  limit = 5,
): Promise<ItemView[]> {
  await dbConnect()
  const docs = await Item.find(type ? { type } : {})
    .sort(SORT)
    .limit(limit)
    .lean()
  return (docs as unknown as ItemDoc[]).map(toView)
}

// 올린 지 days일 이내인 게시물만 (홈의 "새 글")
export async function getRecentItems(
  days: number,
  limit = 5,
): Promise<ItemView[]> {
  await dbConnect()
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
  const docs = await Item.find({ createdAt: { $gte: since } })
    .sort(SORT)
    .limit(limit)
    .lean()
  return (docs as unknown as ItemDoc[]).map(toView)
}

export async function getItemsPage(
  type: ItemType,
  page: number,
  pageSize = PAGE_SIZE,
) {
  await dbConnect()
  const total = await Item.countDocuments({ type })
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(Math.max(1, page), totalPages)

  const docs = await Item.find({ type })
    .sort(SORT)
    .skip((current - 1) * pageSize)
    .limit(pageSize)
    .lean()

  return {
    items: (docs as unknown as ItemDoc[]).map(toView),
    page: current,
    totalPages,
    total,
  }
}
