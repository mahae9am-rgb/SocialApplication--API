import { inject, injectable } from "tsyringe";
import { isValidObjectId } from "mongoose";
import { AppError } from "../../../lib/error/error";
import { TOKENS } from "../../../lib/di/token";
import { CommentRepository } from "../repository/comment.repository";
import { PostRepository } from "../../post/repository/post.repository";
import { CreateCommentDto, UpdateCommentDto } from "../dto";
import { NotificationService } from "../../notification/service/notification.service";
import { NotificationType } from "../../notification/interface/notification.interface";


@injectable()
export class CommentService {
   constructor(
    @inject(TOKENS.CommentRepository) private readonly commentRepository: CommentRepository,
    @inject(TOKENS.PostRepository) private readonly postRepository: PostRepository,
    @inject(NotificationService) private readonly notificationService: NotificationService
) {}

    private findPostOrFail = async (postId: string) => {
        if (!isValidObjectId(postId)) throw new AppError('invalid post id', 400)
        const post = await this.postRepository.findById(postId)
        if (!post) throw new AppError('post not found', 404)
        return post
    }

    private findCommentOrFail = async (commentId: string) => {
        if (!isValidObjectId(commentId)) throw new AppError('invalid comment id', 400)
        const comment = await this.commentRepository.findById(commentId)
        if (!comment) throw new AppError('comment not found', 404)
        return comment
    }
    create = async (myId: string, postId: string, dto: CreateCommentDto) => {
    if (!dto?.content?.trim()) throw new AppError('content is required', 400)

    const post = await this.findPostOrFail(postId)
    if (!post.allowComments) throw new AppError('comments are disabled on this post', 403)

    let parentOwnerId: string | null = null
    if (dto.parentId) {
        const parent = await this.findCommentOrFail(dto.parentId)
        if (parent.postId.toString() !== postId) throw new AppError('parent comment belongs to another post', 400)
        if (parent.parentId) throw new AppError('you can only reply to a main comment', 400)
        parentOwnerId = parent.userId.toString()
    }

    const comment = await this.commentRepository.create({
        content: dto.content,
        postId: postId as any,
        userId: myId as any,
        parentId: (dto.parentId ?? null) as any
    })

    const recipientId = parentOwnerId ?? post.userId.toString()
    const type = dto.parentId ? NotificationType.REPLY : NotificationType.COMMENT
    try {
        await this.notificationService.notify(myId, recipientId, type, comment._id.toString())
    } catch (err) {
        console.error('notification failed', err)
    }

    return comment
}


getByPost = async (postId: string) => {
    await this.findPostOrFail(postId)

    const mains = await this.commentRepository.findMainByPost(postId)
    const replies = await this.commentRepository.findReplies(mains.map((c) => c._id.toString()))

    return mains.map((c) => ({
        ...c.toObject(),
        replies: replies.filter((r) => r.parentId?.toString() === c._id.toString())
    }))
}
    update = async (myId: string, commentId: string, dto: UpdateCommentDto) => {
        if (!dto?.content?.trim()) throw new AppError('content is required', 400)

        const comment = await this.findCommentOrFail(commentId)
        if (comment.userId.toString() !== myId) {
            throw new AppError('you are not the owner of this comment', 403)
        }

        return this.commentRepository.update(
            { _id: commentId },
            { content: dto.content },
            { new: true }
        )
    }
delete = async (myId: string, commentId: string) => {
    const comment = await this.findCommentOrFail(commentId)

    const isCommentOwner = comment.userId.toString() === myId

    const post = await this.postRepository.findById(comment.postId.toString())
    const isPostOwner = post ? post.userId.toString() === myId : false

    if (!isCommentOwner && !isPostOwner) {
        throw new AppError('you are not allowed to delete this comment', 403)
    }

    const replies = await this.commentRepository.findReplies([commentId])
    const targetIds = [commentId, ...replies.map((r) => r._id.toString())]

    await this.commentRepository.deleteReplies(commentId)
    await this.commentRepository.delete({ _id: commentId })

    try {
        await Promise.all(targetIds.map((id) => this.notificationService.removeByTarget(id)))
    } catch (err) {
        console.error('notification cleanup failed', err)
    }
}



}



