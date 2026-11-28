import mongoose, { Schema, Model } from 'mongoose'

export interface IAdminAttempt {
  key: string // fail:<IP해시>:<구간번호> 또는 lock:<IP해시>
  count: number // 틀린 횟수
  expireAt: Date // 이 시각이 지나면 삭제 (lock 은 잠금이 풀리는 시각)
}

const AdminAttemptSchema = new Schema<IAdminAttempt>({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expireAt: { type: Date, required: true },
})

// expireAt 시각이 지나면 MongoDB 가 자동으로 삭제
AdminAttemptSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 })

const AdminAttempt: Model<IAdminAttempt> =
  mongoose.models.AdminAttempt ||
  mongoose.model<IAdminAttempt>('AdminAttempt', AdminAttemptSchema)

export default AdminAttempt
