import { GraphQLBoolean, GraphQLFloat, GraphQLID, GraphQLInt, GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql";

  export const GraphqlUserType = new GraphQLObjectType({name:"UserQuery",fields:{
                id:{type:GraphQLID , resolve:function(parent:any){
                    return parent._id
                }},

                name:{type:GraphQLString,resolve:function(parent:any){
                    return parent.userName
                }},

                email:{type:GraphQLString,resolve:function(parent:any){
                    return parent.Email
                }},
                age:{type:GraphQLInt,resolve:function(parent:any){
                    return parent.age || 20
                }},

                isVerified:{type:GraphQLBoolean,resolve:function(parent:any){
                    return parent.isVeriied
                }}
            }}
        )