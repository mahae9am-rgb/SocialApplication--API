import { container } from "tsyringe";
import { PostService } from "../service/post.service";
import { TOKENS } from "../../../lib/di/token";
import { CreatePostDto } from "../dto";
import { graphqlAuthGuard } from "../../../lib/guard/auth.guard";

const postService = container.resolve<PostService>(TOKENS.PostService)
export async function addPostResolver(parent:any,args:CreatePostDto,context:any) {
    const payload = graphqlAuthGuard(context)
try{
    const post = await postService.create(payload.sub as string,args)
    return { message:"post created successfully",success:true,data:post}

}catch(error){
    throw error
} 
}
