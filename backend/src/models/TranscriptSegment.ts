import mongoose, { Document, Schema } from "mongoose";

export interface ITranscriptSegment extends Document {
  meetingId: mongoose.Types.ObjectId;
  speakerId: string;
  text: string;
  startTime: number;
  endTime: number;
  isFinal: boolean;
  createdAt: Date;
}

const TranscriptSegmentSchema = new Schema<ITranscriptSegment>(
  {
    meetingId: { type: Schema.Types.ObjectId, ref: "Meeting", required: true, index: true },
    speakerId: { type: String, required: true, default: "Speaker A" },
    text: { type: String, required: true },
    startTime: { type: Number, required: true },
    endTime: { type: Number, required: true },
    isFinal: { type: Boolean, default: false },
  },
  { timestamps: true }
);

TranscriptSegmentSchema.index({ meetingId: 1, startTime: 1 });

export default mongoose.model<ITranscriptSegment>("TranscriptSegment", TranscriptSegmentSchema);