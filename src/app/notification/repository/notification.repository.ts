import { injectable } from "tsyringe";
import { NotificationModel } from "../model/notification.model";
import { INotification } from "../interface/notification.interface";
import { abstractRepository } from "../../../lib/db/acbstract.repository";

@injectable()
export class NotificationRepository extends abstractRepository<INotification> {
    constructor() {
        super(NotificationModel)
    }
}
