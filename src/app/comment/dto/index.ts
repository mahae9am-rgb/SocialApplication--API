export interface CreateCommentDto {
    content: string
    parentId?: string

}

export interface UpdateCommentDto {
    content: string
}