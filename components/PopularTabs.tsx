'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'

export interface PopularTab {
  id: string
  label: string
  content: ReactNode // 서버에서 만든 내용
}

// 인기 게시물 탭: 눌러서 고른 쪽만 보여줌 (첫 번째 탭이 기본)
export default function PopularTabs({ tabs }: { tabs: PopularTab[] }) {
  const [selected, setSelected] = useState(tabs[0]?.id)
  // 선택한 탭이 사라진 경우(반응이 없어진 부문 등)에는 첫 번째 탭으로
  const current = tabs.find((t) => t.id === selected) ?? tabs[0]
  if (!current) return null

  return (
    <div className="popular-tabs">
      <div
        className="year-tabs"
        role="tablist"
        aria-label="인기 게시물 보기 선택"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={current.id === t.id}
            className={`year-tab${current.id === t.id ? ' active' : ''}`}
            onClick={() => setSelected(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {current.content}
    </div>
  )
}
