import { Router } from "express";
import { container } from "tsyringe";
import { NotificationController } from "./controller/notification.controller";
import { authGuard } from "../../lib/guard/auth.guard";

const notificationController = container.resolve(NotificationController)

export const router = Router()

router.get('/', authGuard, notificationController.getMine)
router.patch('/seen', authGuard, notificationController.markAllSeen)
router.patch('/:id/seen', authGuard, notificationController.markSeen)
router.delete('/:id', authGuard, notificationController.remove)