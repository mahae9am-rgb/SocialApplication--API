import { Server } from "socket.io"
import {Server as HttpServer} from 'node:http'
import { AuthSocket } from "./socket.auth"
import { registerChat } from "../../app/message/socket/socket"
import { registerUser } from "../../app/user/socketio/socket"
import { registerNotification } from "../../app/notification/socketio/socketio"
export function initSocket(httpServer :HttpServer){
    const io = new Server(httpServer,{
        cors:{origin:'*'}
    })
 
    io.use(AuthSocket)
    
    io.on("connection", async (socket) => {
    socket.join(`user:${socket.data.userId}`)

    registerUser(socket, io)
    registerNotification(socket, io)

    try {
        await registerChat(socket, io)
        console.log("chat registered for", socket.data.userId)
    } catch (err) {
        console.error("registerChat failed:", err)
    }
})



}
