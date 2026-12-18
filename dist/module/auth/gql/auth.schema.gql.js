"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gqlSchema = void 0;
const graphql_1 = require("graphql");
const auth_failds_gql_1 = require("./auth.failds.gql");
const query = new graphql_1.GraphQLObjectType({
    name: "RootQueryType",
    fields: {
        ...auth_failds_gql_1.gqlFailed.welcome,
    },
});
class GQLSchema {
    constructor() { }
    gqlSchema = new graphql_1.GraphQLSchema({
        query: query,
    });
}
exports.gqlSchema = new GQLSchema().gqlSchema;
