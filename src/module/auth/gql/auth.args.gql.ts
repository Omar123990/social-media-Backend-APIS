import { GraphQLInt, GraphQLString } from "graphql";

export const authArgs = {
  name: { type: GraphQLString },
  age: { type: GraphQLInt },
};
