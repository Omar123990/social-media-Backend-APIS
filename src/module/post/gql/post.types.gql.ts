import { GraphQLID, GraphQLInt, GraphQLObjectType, GraphQLString } from "graphql";

export const getAllPostsType = new GraphQLObjectType({
  name: "getAllPosts",
  fields: {
    content: { type: GraphQLString },
    _id: { type: GraphQLID },
    createdBy: { type: GraphQLID },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
    privacy:{type:GraphQLInt}
  },
});
