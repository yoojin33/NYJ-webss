import { cookies } from 'next/headers'
import type { NextResponse } from 'next/server'

export const VISITOR_COOKIE = 'visitor_id'

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

// 쿠키에 저장된 방문자 ID (형식이 올바르지 않거나 없으면 null)
export function getVisitorId(): string | null {
  const value = cookies().get(VISITOR_COOKIE)?.value
  return value && UUID_RE.test(value) ? value : null
}

// 새 방문자 ID를 쿠키로 저장
export function setVisitorCookie(response: NextResponse, visitorId: string) {
  response.cookies.set(VISITOR_COOKIE, visitorId, {
    httpOnly: true, // 자바스크립트로 읽을 수 없게
    sameSite: 'lax', // 다른 사이트에서 보낸 POST에는 쿠키가 실리지 않게
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 365,
    path: '/',
  })
}
