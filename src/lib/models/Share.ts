import mongoose, { Schema, Document } from "mongoose";

export interface IShare extends Document {
  shareId: string;
  content: string;
  createdAt: Date;
}

const ShareSchema = new Schema<IShare>({
  shareId: { type: String, required: true, unique: true, index: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 30 }, // auto-delete after 30 days
});

export default mongoose.models.Share || mongoose.model<IShare>("Share", ShareSchema);
