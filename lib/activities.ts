// 활동 내역: 여기만 고치면 소개 페이지에 반영됩니다. (예시 내용이니 실제 활동으로 바꿔 주세요)
export interface Activity {
  year: number
  month: number // 1~12
  title: string
}

export const ACTIVITIES: Activity[] = [
  { year: 2025, month: 3, title: '정보보호학전공 학기 시작' },
  { year: 2026, month: 3, title: 'React / Next.js 공부 시작' },
  { year: 2026, month: 9, title: '웹서버보안프로그래밍 팀 프로젝트 진행' },
  { year: 2026, month: 9, title: '개인 포트폴리오 사이트 제작' },
  { year: 2026, month: 10, title: '공모전 참가' },
  { year: 2026, month: 12, title: '비마이에이전트 공모전 참가' },
]

// 내년 목표
export const NEXT_GOALS = {
  year: 2027,
  items: [
    '네트워크 관리사 자격증 취득',
    '공모전 1회 이상 수상',
    '웹 보안 프로젝트를 GitHub에 꾸준히 기록하기',
  ],
}
