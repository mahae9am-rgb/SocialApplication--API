
import { injectable } from "tsyringe";
import { commentDocument, commentModel, IComment } from "../model/comment.model";
import { abstractRepository } from "../../../lib/db/acbstract.repository";

@injectable()
export class CommentRepository extends abstractRepository<IComment> {
    constructor() {
        super(commentModel)
    }

    async findById(id: string): Promise<commentDocument | null> {
        return commentModel.findById(id)
    }

    async findByPost(postId: string): Promise<commentDocument[]> {
        return commentModel.find({ postId }).sort({ createdAt: 1 })
    }
    async findMainByPost(postId: string): Promise<commentDocument[]> {
        return commentModel.find({ postId, parentId: null }).sort({ createdAt: 1 })
    }

    async findReplies(parentIds: string[]): Promise<commentDocument[]> {
        return commentModel.find({ parentId: { $in: parentIds } }).sort({ createdAt: 1 })
    }

    async deleteReplies(parentId: string) {
    return commentModel.deleteMany({ parentId })
}
}