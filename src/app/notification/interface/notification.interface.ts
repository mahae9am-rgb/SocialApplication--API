import { Types } from "mongoose";

export enum NotificationType {
  FRIEND_REQUEST = "friend_request",
  ACCEPT_REQUEST = "accept_request",
  LIKE = "like",
  COMMENT = "comment",
  REPLY = "reply",
}

export interface INotification {
  _id?: Types.ObjectId
  recipientId: Types.ObjectId
  senderId: Types.ObjectId
  targetId: Types.ObjectId
  type: NotificationType
  isSeen: boolean
  createdAt?: Date
}