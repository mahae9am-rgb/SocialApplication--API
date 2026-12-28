import { AppError } from "../error/error"
import{env} from '../config/env'
import{Request,Response,NextFunction} from 'express'
import jwt from 'jsonwebtoken'

interface JwtPayload{
    sub:string
    email:string
    role:string
}

export const graphqlAuthGuard = (context:any):JwtPayload=>{
    const authroization=context.headers?.authorization
    if(!authroization) throw new AppError("authrization requeried",403)
        const token = authroization.split(' ')[1]
    if(!token) throw new AppError("token requeried",403)
    const payload = jwt.verify(token,env.jwt.accessSecret)as JwtPayload
    return payload
}

export async function authGuard(req:Request,res:Response,_next:NextFunction){
    try{
        const authorization= req.headers.authorization
        if(!authorization) throw new AppError("authrozation required",403)
        const token = authorization?.split(' ')[1]
        if(!token){
            throw new AppError('no token provided',401)
        }

        const decode = jwt.verify(token,env.jwt.accessSecret) as JwtPayload
    req.user = decode
    _next()
    }
    catch(error){
        _next(error)
    }
    
}
