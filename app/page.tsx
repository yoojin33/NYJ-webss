import ExternalLinks from '@/components/ExternalLinks'
import NewPosts from '@/components/NewPosts'
import PopularSection from '@/components/PopularSection'
import VisitorCount from '@/components/VisitorCount'
import { getVisitStats } from '@/lib/visits'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const stats = await getVisitStats()

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Web Server Security · Portfolio</p>
        <h1>
          안녕하세요,
          <br />
          <span className="mark">남유진</span>의 포트폴리오입니다.
        </h1>
        <p className="muted">
          웹서버보안프로그래밍 수업에서 배운 내용으로 만든 사이트입니다. <br />
          코드와 공부 기록은 아래 링크에서 볼 수 있습니다.
        </p>
        <ExternalLinks />
        <VisitorCount
          initialToday={stats.today}
          initialYesterday={stats.yesterday}
        />
      </section>

      <h2>새 글</h2>
      <NewPosts />

      <PopularSection />
    </>
  )
}
