import { Server, Socket } from "socket.io";

let io: Server | null = null

export function registerNotification(socket: Socket, server: Server) {
    io = server
}

export function sendNotification(recipientId: string, notification: unknown) {
        console.log('send notification:', recipientId, 'io:', !!io,
        'sockets:', io?.sockets.adapter.rooms.get(`user:${recipientId}`)?.size ?? 0)
    io?.to(`user:${recipientId}`).emit('notification:new', notification)
}


