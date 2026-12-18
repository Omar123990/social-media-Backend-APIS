"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authArgs = void 0;
const graphql_1 = require("graphql");
exports.authArgs = {
    name: { type: graphql_1.GraphQLString },
    age: { type: graphql_1.GraphQLInt },
};
