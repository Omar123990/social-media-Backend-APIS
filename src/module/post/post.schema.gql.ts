import {
  GraphQLInt,
  GraphQLObjectType,
  GraphQLSchema,
  GraphQLString,
} from "graphql";
import { gqlPostFailed } from "./gql/post.failds.gql";

const query = new GraphQLObjectType({
  name: "RootQueryType",
  fields: {
    ...gqlPostFailed.registerQuery(),
  },
});
const mutation = new GraphQLObjectType({
  name: "RootMutationType",
  fields: {
    ...gqlPostFailed.registerMutation(),
  },
});

class GQLSchema {
  constructor() {}

  gqlSchema = new GraphQLSchema({
    query: query,
    mutation: mutation,
  });
}

export const gqlSchema = new GQLSchema().gqlSchema;
