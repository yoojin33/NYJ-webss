import mongoose, { Schema, Model } from 'mongoose'

export interface IVisit {
  day: string // 방문한 날짜 (한국 시간, YYYY-MM-DD)
  visitorId: string // 방문자 구분용 랜덤 값 (쿠키)
  ipHash: string // 도배 방지용 IP 해시
}

const VisitSchema = new Schema<IVisit>(
  {
    day: { type: String, required: true, maxlength: 10 },
    visitorId: { type: String, required: true, maxlength: 40 },
    ipHash: { type: String, default: '', maxlength: 64 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
)

// 같은 사람은 하루에 한 번만 센다
VisitSchema.index({ day: 1, visitorId: 1 }, { unique: true })
VisitSchema.index({ ipHash: 1, createdAt: -1 })
// 90일이 지난 기록은 자동 삭제
VisitSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 })

const Visit: Model<IVisit> =
  mongoose.models.Visit || mongoose.model<IVisit>('Visit', VisitSchema)
export default Visit
