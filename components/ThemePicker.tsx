'use client'

import { useEffect, useState } from 'react'

const THEMES = [
  { id: 'blue', label: '파랑', color: '#4357d9' },
  { id: 'violet', label: '보라', color: '#7c5cc4' },
  { id: 'rose', label: '장미', color: '#c4527a' },
] as const

type ThemeId = (typeof THEMES)[number]['id']

const STORAGE_KEY = 'theme-color'

function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some((t) => t.id === value)
}

export default function ThemePicker() {
  const [theme, setTheme] = useState<ThemeId>('blue')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (isThemeId(saved)) {
        setTheme(saved)
        document.documentElement.dataset.theme = saved
      }
    } catch {
      /* 무시 */
    }
  }, [])

  function choose(id: ThemeId) {
    setTheme(id)
    document.documentElement.dataset.theme = id
    try {
      localStorage.setItem(STORAGE_KEY, id)
    } catch {
      /* 무시 */
    }
  }

  return (
    <div className="theme-picker" role="group" aria-label="포인트 색 선택">
      {THEMES.map((t) => (
        <button
          key={t.id}
          type="button"
          className={`theme-dot${theme === t.id ? ' active' : ''}`}
          style={{ background: t.color }}
          onClick={() => choose(t.id)}
          aria-label={`${t.label} 색으로 변경`}
          aria-pressed={theme === t.id}
          title={t.label}
        />
      ))}
    </div>
  )
}
