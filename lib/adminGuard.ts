import { NextResponse } from 'next/server'
import dbConnect from './mongodb'
import AdminAttempt from '@/models/AdminAttempt'
import { isAdmin } from './auth'
import { hashClientIp, isDuplicateKeyError } from './clientKey'

export const MAX_FAILS = 3 // 1분 안에 3번 틀리면
export const WINDOW_MS = 60 * 1000 // 횟수를 세는 구간
export const LOCK_MS = 60 * 1000 // 1분 동안 잠금
export const LOCK_MESSAGE = '잠시 후 다시 시도하세요.'

function locked(seconds: number) {
  return NextResponse.json(
    { error: LOCK_MESSAGE },
    { status: 429, headers: { 'Retry-After': String(Math.max(1, seconds)) } },
  )
}

// 틀린 횟수 1 증가 (구간별 문서를 만들어 원자적으로 증가)
async function bumpFails(key: string, now: number): Promise<number> {
  const run = () =>
    AdminAttempt.findOneAndUpdate(
      { key },
      {
        $inc: { count: 1 },
        $setOnInsert: { expireAt: new Date(now + 2 * WINDOW_MS) },
      },
      { upsert: true, new: true },
    )
  try {
    return (await run())?.count ?? 1
  } catch (err) {
    if (!isDuplicateKeyError(err)) throw err
    return (await run())?.count ?? 1 // 동시에 만들어진 경우 한 번 더
  }
}

// 관리자 확인. 통과하면 null, 막히면 그대로 돌려줄 응답을 반환
//  1) 잠금 상태면 비밀번호를 비교하기 '전에' 바로 거절
//  2) 비밀번호가 맞으면 통과
//  3) 틀리면 횟수를 세고, 5번째 실패에서 1분 잠금
export async function requireAdmin(
  request: Request,
): Promise<NextResponse | null> {
  await dbConnect()
  const ip = hashClientIp(request)
  const now = Date.now()

  const lock = await AdminAttempt.findOne({
    key: `lock:${ip}`,
    expireAt: { $gt: new Date(now) },
  }).lean()
  if (lock) return locked(Math.ceil((lock.expireAt.getTime() - now) / 1000))

  if (isAdmin(request)) return null

  const fails = await bumpFails(
    `fail:${ip}:${Math.floor(now / WINDOW_MS)}`,
    now,
  )
  if (fails >= MAX_FAILS) {
    await AdminAttempt.updateOne(
      { key: `lock:${ip}` },
      { $set: { count: 0, expireAt: new Date(now + LOCK_MS) } },
      { upsert: true },
    )
    return locked(Math.ceil(LOCK_MS / 1000))
  }
  return NextResponse.json({ error: '권한이 없습니다.' }, { status: 401 })
}
