import mongoose, { Schema, Model } from 'mongoose'

export interface IReaction {
  targetKey: string // item:<게시물 ID> 또는 project:main
  reaction: string // like | fire | idea
  visitorId: string // 방문자 구분용 랜덤 값 (쿠키)
  ipHash: string // 도배 방지용 IP 해시
}

const ReactionSchema = new Schema<IReaction>(
  {
    targetKey: { type: String, required: true, maxlength: 40 },
    reaction: { type: String, required: true, enum: ['like', 'fire', 'idea'] },
    visitorId: { type: String, required: true, maxlength: 40 },
    ipHash: { type: String, default: '', maxlength: 64 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
)

// 같은 방문자는 같은 게시물에 같은 리액션을 한 번만 (서로 다른 리액션은 중복 선택 가능)
ReactionSchema.index(
  { targetKey: 1, visitorId: 1, reaction: 1 },
  { unique: true },
)
ReactionSchema.index({ ipHash: 1, createdAt: -1 })
ReactionSchema.index({ targetKey: 1, reaction: 1 })

const Reaction: Model<IReaction> =
  mongoose.models.Reaction ||
  mongoose.model<IReaction>('Reaction', ReactionSchema)
export default Reaction
