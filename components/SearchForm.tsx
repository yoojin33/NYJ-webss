import Link from 'next/link'

interface SearchFormProps {
  action: string // 검색할 페이지 주소 (예: /team)
  q: string
}

// 서버 컴포넌트: 자바스크립트 없이 동작하는 일반 GET 폼
export default function SearchForm({ action, q }: SearchFormProps) {
  return (
    <form className="search-form" action={action} method="get" role="search">
      <input
        type="search"
        name="q"
        defaultValue={q}
        placeholder="제목, 설명, 태그로 검색"
        maxLength={100}
        aria-label="게시물 검색"
      />
      <button type="submit" className="btn">
        검색
      </button>
      {q && (
        <Link href={action} className="search-clear">
          전체 보기
        </Link>
      )}
    </form>
  )
}
