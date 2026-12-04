import mongoose, { Document, Schema } from "mongoose";

export interface IActionItem {
  task: string;
  owner: string | null;
  deadline: string | null;
  status: string;
}

export interface IMeetingNotes extends Document {
  meetingId: mongoose.Types.ObjectId;
  summary: string;
  keyPoints: string[];
  decisions: string[];
  actionItems: IActionItem[];
  openQuestions: string[];
}

const ActionItemSchema = new Schema<IActionItem>(
  {
    task: { type: String, required: true },
    owner: { type: String, default: null },
    deadline: { type: String, default: null },
    status: { type: String, default: "pending" },
  },
  { _id: false }
);

const MeetingNotesSchema = new Schema<IMeetingNotes>(
  {
    meetingId: { type: Schema.Types.ObjectId, ref: "Meeting", required: true, unique: true },
    summary: { type: String, default: "" },
    keyPoints: { type: [String], default: [] },
    decisions: { type: [String], default: [] },
    actionItems: { type: [ActionItemSchema], default: [] },
    openQuestions: { type: [String], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model<IMeetingNotes>("MeetingNotes", MeetingNotesSchema);