'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { REACTIONS } from '@/lib/reactions'
import type { ReactionCounts, ReactionId } from '@/lib/reactions'

interface ReactionBarProps {
  targetKey: string // item:<ID> 또는 project:main
  initialCounts: ReactionCounts
  initialMine: ReactionId[]
}

export default function ReactionBar({
  targetKey,
  initialCounts,
  initialMine,
}: ReactionBarProps) {
  const router = useRouter()
  const [counts, setCounts] = useState(initialCounts)
  const [mine, setMine] = useState<ReactionId[]>(initialMine)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function toggle(reaction: ReactionId) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/reactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetKey, reaction }),
      })
      const data = await res.json()
      if (res.ok) {
        setCounts(data.counts)
        setMine(data.mine)
        router.refresh() // 저장된 화면 캐시를 비워서, 홈 순위가 새로고침 없이 바로 최신으로 보이게
      } else {
        setError(data.error || '실패했습니다.')
      }
    } catch {
      setError('네트워크 오류가 발생했습니다.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <span className="reaction-wrap">
      {error && <span className="msg">{error}</span>}
      {REACTIONS.map((r) => {
        const active = mine.includes(r.id)
        return (
          <button
            key={r.id}
            type="button"
            className={`reaction-btn${active ? ' active' : ''}`}
            onClick={() => toggle(r.id)}
            disabled={busy}
            aria-pressed={active}
            aria-label={`${r.label} ${active ? '취소' : ''}`.trim()}
            title={r.label}
          >
            <span aria-hidden="true">{r.emoji}</span> {counts[r.id]}
          </button>
        )
      })}
    </span>
  )
}
