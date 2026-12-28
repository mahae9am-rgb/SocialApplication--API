import { model,Types,Schema } from "mongoose";
import { IGroup } from "../interface/group.interface";


export const schema = new Schema<IGroup>({
    name:[{type:String , required:true}],
    users:[{type:Schema.Types.ObjectId,ref:'User',required:true}],
    roomId:{type:String,required:true},
    admins:[{type:Schema.Types.ObjectId,ref:"User"}]

},
{
    timestamps:true
})

export const Group = model<IGroup>("Group",schema)