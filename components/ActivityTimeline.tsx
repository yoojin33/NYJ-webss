'use client'

import { useMemo, useState } from 'react'
import { ACTIVITIES, NEXT_GOALS } from '@/lib/activities'

type Selected = number | 'goal'

export default function ActivityTimeline() {
  const years = useMemo(
    () =>
      Array.from(new Set(ACTIVITIES.map((a) => a.year))).sort((a, b) => a - b),
    [],
  )
  // 처음에는 가장 최근 연도를 보여줌
  const [selected, setSelected] = useState<Selected>(
    years.length ? years[years.length - 1] : 'goal',
  )

  const list = useMemo(
    () =>
      typeof selected === 'number'
        ? ACTIVITIES.filter((a) => a.year === selected).sort(
            (a, b) => a.month - b.month,
          )
        : [],
    [selected],
  )

  return (
    <div className="activity">
      <div className="year-tabs" role="tablist" aria-label="연도 선택">
        {years.map((y) => (
          <button
            key={y}
            type="button"
            role="tab"
            aria-selected={selected === y}
            className={`year-tab${selected === y ? ' active' : ''}`}
            onClick={() => setSelected(y)}
          >
            {y}
          </button>
        ))}
        <button
          type="button"
          role="tab"
          aria-selected={selected === 'goal'}
          className={`year-tab goal${selected === 'goal' ? ' active' : ''}`}
          onClick={() => setSelected('goal')}
        >
          {NEXT_GOALS.year} 목표
        </button>
      </div>

      {selected === 'goal' ? (
        <ul className="activity-list">
          {NEXT_GOALS.items.map((g) => (
            <li key={g}>
              <span className="activity-date">{NEXT_GOALS.year}</span>
              <span>{g}</span>
            </li>
          ))}
        </ul>
      ) : list.length === 0 ? (
        <p className="muted">이 해에 등록된 활동이 없습니다.</p>
      ) : (
        <ul className="activity-list">
          {list.map((a) => (
            <li key={`${a.year}-${a.month}-${a.title}`}>
              <span className="activity-date">
                {a.year}.{String(a.month).padStart(2, '0')}
              </span>
              <span>{a.title}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
