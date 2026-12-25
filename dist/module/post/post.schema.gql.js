"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gqlSchema = void 0;
const graphql_1 = require("graphql");
const post_failds_gql_1 = require("./gql/post.failds.gql");
const query = new graphql_1.GraphQLObjectType({
    name: "RootQueryType",
    fields: {
        ...post_failds_gql_1.gqlPostFailed.registerQuery(),
    },
});
const mutation = new graphql_1.GraphQLObjectType({
    name: "RootMutationType",
    fields: {
        ...post_failds_gql_1.gqlPostFailed.registerMutation(),
    },
});
class GQLSchema {
    constructor() { }
    gqlSchema = new graphql_1.GraphQLSchema({
        query: query,
        mutation: mutation,
    });
}
exports.gqlSchema = new GQLSchema().gqlSchema;
