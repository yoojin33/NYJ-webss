'use client'

import { useEffect, useState } from 'react'

interface VisitorCountProps {
  initialToday: number
  initialYesterday: number
}

export default function VisitorCount({
  initialToday,
  initialYesterday,
}: VisitorCountProps) {
  const [today, setToday] = useState(initialToday)
  const [yesterday, setYesterday] = useState(initialYesterday)

  // 이 탭에서 처음 열었을 때 한 번만 방문을 기록
  useEffect(() => {
    try {
      if (sessionStorage.getItem('visit-sent')) return
      sessionStorage.setItem('visit-sent', '1')
    } catch {
      /* 저장소를 못 쓰는 환경이면 그냥 진행 */
    }
    fetch('/api/visit', { method: 'POST' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (
          data &&
          typeof data.today === 'number' &&
          typeof data.yesterday === 'number'
        ) {
          setToday(data.today)
          setYesterday(data.yesterday)
        }
      })
      .catch(() => {})
  }, [])

  return (
    <div className="visit-stats" aria-label="방문자 수">
      <span className="visit-today">
        오늘 <strong>{today.toLocaleString()}</strong>명 방문
      </span>
      <span className="visit-yesterday">
        어제 {yesterday.toLocaleString()}명
      </span>
    </div>
  )
}
