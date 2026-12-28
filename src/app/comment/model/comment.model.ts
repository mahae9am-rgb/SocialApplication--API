import { HydratedDocument, model, Schema, Types } from "mongoose";

export interface IComment {
    content: string
    postId: Types.ObjectId
    userId: Types.ObjectId
    parentId?: Types.ObjectId | null

}

export type commentDocument = HydratedDocument<IComment>

const schema = new Schema<IComment>({
    content: { type: String, required: true, trim: true, maxLength: 500 },
    postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    parentId: { type: Schema.Types.ObjectId, ref: 'Comment', default: null }

}, { timestamps: true })

export const commentModel = model<IComment>("Comment", schema)