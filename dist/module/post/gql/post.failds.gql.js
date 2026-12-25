"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gqlPostFailed = void 0;
const graphql_1 = require("graphql");
const post_args_gql_1 = require("./post.args.gql");
const post_resolver_1 = require("./post.resolver");
const post_types_gql_1 = require("./post.types.gql");
const post_type_1 = require("../../../common/types/post.type");
class GQLPostFailed {
    registerQuery = () => ({
        getPostById: {
            type: post_types_gql_1.getAllPostsType,
            args: post_args_gql_1.getAllPostsArgs,
            resolve: post_resolver_1.postResolverInstance.getAllPostsResolve,
        },
    });
    registerMutation = () => ({
        createPost: {
            type: graphql_1.GraphQLString,
            args: {
                title: { type: graphql_1.GraphQLString },
                content: { type: graphql_1.GraphQLString },
                privacy: {
                    type: new graphql_1.GraphQLEnumType({
                        name: "createPostEnum",
                        values: {
                            public: { value: post_type_1.PostPrivacyEnum.ALL },
                            friends: { value: post_type_1.PostPrivacyEnum.FRIENDS },
                            me: { value: post_type_1.PostPrivacyEnum.ME },
                        },
                    }),
                },
                allowShare: { type: graphql_1.GraphQLBoolean },
            },
            resolve: post_resolver_1.postResolverInstance.createPost,
        },
    });
}
exports.gqlPostFailed = new GQLPostFailed();
