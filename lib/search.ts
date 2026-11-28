const MAX_QUERY_LENGTH = 100
const MAX_TERMS = 5
const MAX_TERM_LENGTH = 30

// 정규식 특수문자를 글자 그대로 취급하도록 이스케이프
export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// 주소의 ?q= 값을 안전하게 해석. 문자열이 아니면(배열 등) 검색하지 않음
export function parseSearchQuery(raw: unknown): { q: string; terms: string[] } {
  if (typeof raw !== 'string') return { q: '', terms: [] }
  const q = raw.trim().slice(0, MAX_QUERY_LENGTH)

  const terms: string[] = []
  for (const piece of q.split(/\s+/)) {
    const term = piece.replace(/^#+/, '').slice(0, MAX_TERM_LENGTH) // #태그 로 입력해도 찾아지게
    if (term && !terms.includes(term)) terms.push(term)
    if (terms.length >= MAX_TERMS) break
  }
  return { q, terms }
}

// 제목·설명·태그 중 하나라도, 검색어 중 하나라도 겹치면 검색됨
export function buildSearchFilter(terms: string[]): Record<string, unknown> {
  if (terms.length === 0) return {}
  const or: Record<string, unknown>[] = []
  for (const term of terms) {
    const rx = new RegExp(escapeRegExp(term), 'i')
    or.push({ title: rx }, { description: rx }, { tags: rx })
  }
  return { $or: or }
}
