import Link from 'next/link'

interface PaginationProps {
  page: number
  totalPages: number
  basePath: string // 예: /team
  query?: string // 검색어 (있으면 페이지를 넘겨도 유지)
}

function getPages(page: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const set = new Set([1, total, page - 1, page, page + 1])
  const nums = Array.from(set)
    .filter((n) => n >= 1 && n <= total)
    .sort((a, b) => a - b)
  const out: (number | '…')[] = []
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) out.push('…')
    out.push(n)
  })
  return out
}

export default function Pagination({
  page,
  totalPages,
  basePath,
  query = '',
}: PaginationProps) {
  if (totalPages <= 1) return null

  const href = (p: number) => {
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (p > 1) params.set('page', String(p))
    const qs = params.toString()
    return qs ? `${basePath}?${qs}` : basePath
  }

  return (
    <nav className="pager" aria-label="페이지 이동">
      {page > 1 ? (
        <Link
          className="pager-link"
          href={href(page - 1)}
          aria-label="이전 페이지"
        >
          ‹
        </Link>
      ) : (
        <span className="pager-link disabled" aria-disabled="true">
          ‹
        </span>
      )}

      {getPages(page, totalPages).map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="pager-gap">
            …
          </span>
        ) : (
          <Link
            key={p}
            className={`pager-link${p === page ? ' active' : ''}`}
            href={href(p)}
            aria-current={p === page ? 'page' : undefined}
          >
            {p}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link
          className="pager-link"
          href={href(page + 1)}
          aria-label="다음 페이지"
        >
          ›
        </Link>
      ) : (
        <span className="pager-link disabled" aria-disabled="true">
          ›
        </span>
      )}
    </nav>
  )
}
