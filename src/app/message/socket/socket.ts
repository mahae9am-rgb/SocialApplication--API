import { container } from "tsyringe"
import { UserService } from "../../user/service/user.service"
import { Server, Socket } from "socket.io"
import { TOKENS } from "../../../lib/di/token"
import { OnModel } from "../../user/interface/message.interface"
type Ack = (res: { ok: boolean; error?: string }) => void



interface MessagePrivate{
    text:string
    to:string
}
interface MessageGroup{
    text:string
    groupId:string
}
const userService=container.resolve<UserService>(TOKENS.UserService)

export async function registerChat(socket: Socket, io: Server) {

    const userService = container.resolve<UserService>(TOKENS.UserService)
    const me = { id: String(socket.data.userId) }

    try {
        const groups = await userService.getGroups(me.id)
        groups.forEach((group) => socket.join(`group:${group._id}`))
    } catch (err) {
        console.error("could not load groups", err)
    }

    socket.on("send_message", async (data: MessagePrivate, ack?: Ack) => {
        try {
            if (!data?.to || !data?.text?.trim()) throw new Error("invalid message")
            if (String(data.to) === me.id) throw new Error("invalid message")

            const msg = await userService.saveMessage(me.id, {
                text: data.text.trim(),
                to: data.to,
                onModel: OnModel.User,
            })

            io.to([`user:${data.to}`, `user:${me.id}`]).emit("new_message", msg)
            ack?.({ ok: true })
        } catch (err) {
            ack?.({ ok: false, error: (err as Error).message })
        }
    })

    socket.on("GroupMessage", async (data: MessageGroup, ack?: Ack) => {
        try {
            if (!socket.rooms.has(`group:${data?.groupId}`)) throw new Error("not a member of this group")
            if (!data.text?.trim()) throw new Error("invalid message")

            const msg = await userService.saveMessage(me.id, {
                text: data.text.trim(),
                to: data.groupId,
                onModel: OnModel.Group,
            })

            io.to(`group:${data.groupId}`).emit("GroupMessage", msg)
            ack?.({ ok: true })
        } catch (err) {
            ack?.({ ok: false, error: (err as Error).message })
        }
    })

    socket.on("typing", (data: { to?: string; groupId?: string }) => {
        if (data?.to) io.to(`user:${data.to}`).emit("user_typing", { from: me.id })
        if (data?.groupId && socket.rooms.has(`group:${data.groupId}`)) {
            socket.to(`group:${data.groupId}`).emit("user_typing", { from: me.id, groupId: data.groupId })
        }
    })
}