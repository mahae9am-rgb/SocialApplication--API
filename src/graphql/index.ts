import { GraphQLBoolean, GraphQLNonNull, GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql"
import { createHandler } from "graphql-http/lib/use/express"
import { GraphqlUserType } from "../app/user/graphql/user.type"
import { GraphqlUserResolver } from "../app/user/graphql/user.resolve"
import { addPostResolver } from "../app/post/graphql/post.resolve"
import { PostResponse } from "../app/post/graphql/post.type"

const query = new GraphQLObjectType({
    name: "RouteQuery",
    fields: {
        user: {
            type: GraphqlUserType,
            resolve: GraphqlUserResolver
        }
    }
})

const mutation = new GraphQLObjectType({
    name: "MutationQuery",
    fields: {
        addPost: {
            args: {
                    title: { type: new GraphQLNonNull(GraphQLString) },
                content: { type: new GraphQLNonNull(GraphQLString) },
                allowComments: { type: GraphQLBoolean }
            },
            type: PostResponse,
            resolve: addPostResolver
        }
    }
})

const schema = new GraphQLSchema({ query, mutation })

export const GQLHandler = createHandler({
    schema,
    context: (req) => {
        return { headers: req.headers }
    }
})