"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gqlFailed = void 0;
const auth_args_gql_1 = require("./auth.args.gql");
const auth_resolver_1 = require("./auth.resolver");
const auth_types_gql_1 = require("./auth.types.gql");
class GQLFailed {
    constructor() { }
    welcome() {
        sayHi: {
            type: auth_types_gql_1.authType;
            args: auth_args_gql_1.authArgs;
            resolve: auth_resolver_1.authResolverInstance.resolve;
        }
    }
}
exports.gqlFailed = new GQLFailed();
