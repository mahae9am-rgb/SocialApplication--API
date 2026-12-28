import { Schema, model } from "mongoose";
import { INotification, NotificationType } from "../interface/notification.interface";

const schema = new Schema<INotification>({
  recipientId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String, enum: Object.values(NotificationType), required: true },
  targetId: { type: Schema.Types.ObjectId, required: true },
  isSeen: { type: Boolean, default: false }
}, { timestamps: { createdAt: true, updatedAt: false } })

schema.index({ recipientId: 1, createdAt: -1 })

export const NotificationModel = model<INotification>("Notification", schema);