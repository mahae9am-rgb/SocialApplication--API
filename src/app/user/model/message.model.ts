import { model,Schema, STATES } from "mongoose";
import {OnModel ,IMessage } from "../interface/message.interface";

export const schema= new Schema<IMessage>({
    text:{type:String,required:true},
    from:{type:Schema.Types.ObjectId,required:true,ref:'User'},
    to:{type:Schema.Types.ObjectId,required:true,refPath:'OnModel'},
    onModel:{type:String,required:true,enum:OnModel}
})


export const Message = model<IMessage>("Message",schema)