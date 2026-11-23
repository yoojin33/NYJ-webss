'use client'

import { useEffect, useRef, useState } from 'react'

// 게시물에 첨부된 링크를 클립보드에 복사
export default function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  async function copy() {
    let ok = false
    try {
      await navigator.clipboard.writeText(url)
      ok = true
    } catch {
      // clipboard API 를 못 쓰는 환경(http 등)을 위한 대체 방법
      const ta = document.createElement('textarea')
      ta.value = url
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try {
        ok = document.execCommand('copy')
      } catch {
        ok = false
      }
      document.body.removeChild(ta)
    }
    if (!ok) return

    setCopied(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1500)
  }

  return (
    <span className="copy-wrap">
      {copied && (
        <span className="copied" role="status">
          복사됨
        </span>
      )}
      <button
        type="button"
        className="copy-btn"
        onClick={copy}
        aria-label="첨부된 링크 복사"
        title="첨부된 링크 복사"
      >
        🔗
      </button>
    </span>
  )
}
