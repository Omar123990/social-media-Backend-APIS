import {
  GraphQLBoolean,
  GraphQLEnumType,
  GraphQLID,
  GraphQLString,
} from "graphql";
import { getAllPostsArgs } from "./post.args.gql";
import { postResolverInstance } from "./post.resolver";
import { getAllPostsType } from "./post.types.gql";
import { PostPrivacyEnum } from "../../../common/types/post.type";

class GQLPostFailed {
  registerQuery = () => ({
    getPostById: {
      type: getAllPostsType,
      args: getAllPostsArgs,
      resolve: postResolverInstance.getAllPostsResolve,
    },
  });

  registerMutation = () => ({
    createPost: {
      type: GraphQLString,
      args: {
        title: { type: GraphQLString },
        content: { type: GraphQLString },
        privacy: {
          type: new GraphQLEnumType({
            name: "createPostEnum",
            values: {
              public: { value: PostPrivacyEnum.ALL },
              friends: { value: PostPrivacyEnum.FRIENDS },
              me: { value: PostPrivacyEnum.ME },
            },
          }),
        },
        allowShare: { type: GraphQLBoolean },
      },
      resolve: postResolverInstance.createPost,
    },
  });
}

export const gqlPostFailed = new GQLPostFailed();
