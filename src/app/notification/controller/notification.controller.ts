import { inject, injectable } from "tsyringe";
import { Request, Response } from "express";
import { NotificationService } from "../service/notification.service";
import { isValidObjectId } from "mongoose";
@injectable()
export class NotificationController {
    constructor(
        @inject(NotificationService) private readonly notificationService: NotificationService
    ) {}

    getMine = async (req: Request, res: Response) => {
        const data = await this.notificationService.getMine(req.user!.sub)
        res.status(200).json({ message: 'notifications fetched', data })
    }
    markSeen = async (req: Request, res: Response) => {
    const id = req.params.id as string

    if (!isValidObjectId(id)) {
        res.status(400).json({ message: 'invalid notification id' })
        return
    }

    const data = await this.notificationService.markSeen(req.user!.sub, id)

    if (!data) {
        res.status(404).json({ message: 'notification not found' })
        return
    }

    res.status(200).json({ message: 'notification seen', data })
}

markAllSeen = async (req: Request, res: Response) => {
    const data = await this.notificationService.markAllSeen(req.user!.sub)
    res.status(200).json({ message: 'all notifications seen', data })
}
remove = async (req: Request, res: Response) => {
    const id = req.params.id as string

    if (!isValidObjectId(id)) {
        res.status(400).json({ message: 'invalid notification id' })
        return
    }

    const data = await this.notificationService.remove(req.user!.sub, id)

    if (!data) {
        res.status(404).json({ message: 'notification not found' })
        return
    }

    res.status(200).json({ message: 'notification deleted' })
}
}