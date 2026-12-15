import { GraphQLInt, GraphQLObjectType, GraphQLString } from "graphql";

export const authType = new GraphQLObjectType({
  name: "HelloType",
  fields: {
    name: { type: GraphQLString },
    age: { type: GraphQLInt },
  },
});
