import mongoose, { Document, Schema } from "mongoose";

export interface IShareLink extends Document {
  meetingId: mongoose.Types.ObjectId;
  tokenHash: string;
  expiresAt?: Date;
  revokedAt?: Date;
  createdAt: Date;
}

const ShareLinkSchema = new Schema<IShareLink>(
  {
    meetingId: { type: Schema.Types.ObjectId, ref: "Meeting", required: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date },
    revokedAt: { type: Date },
  },
  { timestamps: true }
);

ShareLinkSchema.index({ tokenHash: 1 });

export default mongoose.model<IShareLink>("ShareLink", ShareLinkSchema);