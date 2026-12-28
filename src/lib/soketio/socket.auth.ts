import { Socket } from "socket.io";
import  Jwt  from "jsonwebtoken";
import { env } from "../config/env";
import { ExtendedError } from "socket.io";


export function AuthSocket(socket: Socket, next: (err?: ExtendedError | undefined) => void) {
    try{
    const token = socket.handshake.auth.token
    if(!token) throw Error('unAuthoried')
     const payload = Jwt.verify(token,env.jwt.accessSecret)   
socket.data.userId = String(payload.sub)
    next()
    }catch(err){
        next (new Error('unAuthoried'))
    }
}
