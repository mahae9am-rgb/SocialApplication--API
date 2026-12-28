import { injectable } from "tsyringe";
import { NotificationModel } from "../model/notification.model";
import { NotificationType } from "../interface/notification.interface";
import { sendNotification } from "../socketio/socketio"
@injectable()
export class NotificationService {
notify = async (senderId: string, recipientId: string, type: NotificationType, targetId: string) => {
    if (senderId === recipientId) return null

    const notification = await NotificationModel.create({
        senderId: senderId as any,
        recipientId: recipientId as any,
        type,
        targetId: targetId as any
    })

    sendNotification(recipientId, notification)
    return notification
}


    getMine = async (userId: string) => {
    const [notifications, unseenCount] = await Promise.all([
        NotificationModel.find({ recipientId: userId }).sort({ createdAt: -1 }).limit(50),
        NotificationModel.countDocuments({ recipientId: userId, isSeen: false })
    ])
    return { unseenCount, notifications }
}
markSeen = async (userId: string, notificationId: string) => {
    return NotificationModel.findOneAndUpdate(
        { _id: notificationId, recipientId: userId },
        { isSeen: true },
        { new: true }
    )
}

markAllSeen = async (userId: string) => {
    const result = await NotificationModel.updateMany(
        { recipientId: userId, isSeen: false },
        { isSeen: true }
    )
    return { updated: result.modifiedCount }
}
remove = async (userId: string, notificationId: string) => {
    return NotificationModel.findOneAndDelete({ _id: notificationId, recipientId: userId })
}

removeByTarget = async (targetId: string) => {
    return NotificationModel.deleteMany({ targetId: targetId as any })
}
}