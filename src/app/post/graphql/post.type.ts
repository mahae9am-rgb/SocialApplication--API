import { GraphQLBoolean, GraphQLFloat, GraphQLID, GraphQLInt, GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql";
import { GraphqlUserType } from "../../user/graphql/user.type";
import { success } from "zod";
import { resolve } from "node:dns";
import { container } from "tsyringe";
import { UserRepository } from "../../user/repository/user.repository";
import { TOKENS } from "../../../lib/di/token";

export const GraphqlPostType = new GraphQLObjectType({name:"PostQuery",fields:{
    id:{type:GraphQLID,resolve:function(parent:any){
        return parent._id
    }},
    content:{type:GraphQLString},
    allowComments:{type:GraphQLBoolean},
    user:{type:GraphqlUserType,
   resolve: async (parent: any) => {
    const userRepo = container.resolve<UserRepository>(TOKENS.UserRepository)
    return userRepo.getOne({ _id: parent.userId })
}
  
}}})

export const PostResponse = new GraphQLObjectType({
    name:"PostResponse",
    fields:{
        message:{type:GraphQLString},
        success:{type:GraphQLBoolean},
        data:{type:GraphqlPostType}
    }
})