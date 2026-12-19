import {
  GraphQLInt,
  GraphQLObjectType,
  GraphQLSchema,
  GraphQLString,
} from "graphql";
import { gqlFailed } from "./gql/auth.failds.gql";

const query = new GraphQLObjectType({
  name: "RootQueryType",
  fields: {
   ...gqlFailed.welcome,
  },
});

class GQLSchema {
  constructor() {}

  gqlSchema = new GraphQLSchema({
    query: query,
  });
}

export const gqlSchema = new GQLSchema().gqlSchema;
