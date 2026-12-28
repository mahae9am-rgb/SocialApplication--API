import { Types } from 'mongoose'
import {Gender} from '../../auth/enum/auth.enum'


export interface updateProfileDto{
    userName?:string,
    gender:Gender,
    phoneNumber?:string
}

export interface CreateGroupDto{
    name:string
    users?:(string|Types.ObjectId)[]
    admins:(string|Types.ObjectId)[]

}