import { Types } from "mongoose";


export interface IGroup {
    name:string
    users:(string | Types.ObjectId)[]
    admins:(string | Types.ObjectId)[]
    roomId: string
    createdAt:Date
    updatedAt:Date
}