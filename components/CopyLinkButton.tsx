'use client'

import { useEffect, useRef, useState } from 'react'

export default function CopyLinkButton({ anchorId }: { anchorId: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  async function copy() {
    const url = `${window.location.origin}${window.location.pathname}${window.location.search}#${anchorId}`
    let ok = false
    try {
      await navigator.clipboard.writeText(url)
      ok = true
    } catch {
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
        aria-label="게시물 링크 복사"
        title="링크 복사"
      >
        🔗
      </button>
    </span>
  )
}
