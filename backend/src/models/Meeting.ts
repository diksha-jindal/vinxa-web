import mongoose, { Document, Schema } from "mongoose";

export type MeetingStatus = "created" | "recording" | "completed";
export type RecordingSource = "mic" | "tab";

export interface IMeeting extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  status: MeetingStatus;
  recordingSource: RecordingSource;
  startedAt?: Date;
  endedAt?: Date;
  duration?: number;
  recordingUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MeetingSchema = new Schema<IMeeting>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, default: "Untitled Meeting" },
    status: { type: String, enum: ["created", "recording", "completed"], default: "created" },
    recordingSource: { type: String, enum: ["mic", "tab"], default: "mic" },
    startedAt: { type: Date },
    endedAt: { type: Date },
    duration: { type: Number, default: 0 },
    recordingUrl: { type: String },
  },
  { timestamps: true }
);

// Dashboard me recent meetings fast lane ke liye
MeetingSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model<IMeeting>("Meeting", MeetingSchema);