import { Server, Socket } from "socket.io";
import { container } from "tsyringe";
import { UserService } from "../service/user.service";
import { TOKENS } from "../../../lib/di/token";
import { OnModel } from "../interface/message.interface";
type Ack = (res: { ok: boolean; error?: string }) => void

interface MessgaePrivate{
    text:string
    to:string
}
interface MessageGroupP{
    text:string
    groupId:string
}


const userService = container.resolve<UserService>(TOKENS.UserService)


export function registerUser(socket: Socket, io: Server) {
    const userId = socket.data.userId

    if (io.sockets.adapter.rooms.get(`user:${userId}`)?.size === 1) {
        socket.broadcast.emit("user_online", { userId })
    }

    const online = new Set<string>()
    for (const [, s] of io.sockets.sockets) {
        if (s.id !== socket.id) online.add(String(s.data.userId))
    }
    socket.emit("online_users", [...online])

    socket.on("disconnect", () => {
        if (!io.sockets.adapter.rooms.get(`user:${userId}`)?.size) {
            socket.broadcast.emit("user_offline", { userId })
        }
    })
}