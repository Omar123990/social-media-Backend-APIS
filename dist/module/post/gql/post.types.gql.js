"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllPostsType = void 0;
const graphql_1 = require("graphql");
exports.getAllPostsType = new graphql_1.GraphQLObjectType({
    name: "getAllPosts",
    fields: {
        content: { type: graphql_1.GraphQLString },
        _id: { type: graphql_1.GraphQLID },
        createdBy: { type: graphql_1.GraphQLID },
        createdAt: { type: graphql_1.GraphQLString },
        updatedAt: { type: graphql_1.GraphQLString },
        privacy: { type: graphql_1.GraphQLInt }
    },
});
