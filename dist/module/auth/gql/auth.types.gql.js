"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authType = void 0;
const graphql_1 = require("graphql");
exports.authType = new graphql_1.GraphQLObjectType({
    name: "HelloType",
    fields: {
        name: { type: graphql_1.GraphQLString },
        age: { type: graphql_1.GraphQLInt },
    },
});
