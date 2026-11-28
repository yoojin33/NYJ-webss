import crypto from 'crypto'

// 방문자 IP를 해시한 값 (IP 원본은 저장하지 않음)
// 비밀값이 없으면 조용히 기본값을 쓰지 않고 바로 에러를 냄 (fail fast)
export function hashClientIp(request: Request): string {
  const secret = process.env.ADMIN_PASSWORD
  if (!secret) {
    throw new Error(
      'ADMIN_PASSWORD 환경변수가 없습니다. .env.local 또는 Vercel 환경변수를 확인하세요.',
    )
  }
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local'
  return crypto
    .createHmac('sha256', secret)
    .update(ip)
    .digest('hex')
    .slice(0, 32)
}

export function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    (err as { code?: number }).code === 11000
  )
}
