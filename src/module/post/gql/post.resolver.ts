import { UnauthorizedException } from "../../../common/exceptions/error.exception";
import { verifyToken } from "../../../common/service/token.service";
import { PostPrivacyEnum } from "../../../common/types/post.type";
import { postGQLService } from "./post.service";

class PostResolver {
  constructor() {}

  async getAllPostsResolve(parent: unknown, args: { postId: string }) {
    let { postId } = args;
    let data = await postGQLService.getOnePost(postId);
    return data;
  }
  async createPost(
  parent: unknown,
  args: {
    content: string;
    privacy: PostPrivacyEnum;
    allowShare: boolean;
  },
  ctx: any,
) {
  const authorization = ctx?.req?.headers?.authorization;
  const [scheme, token] =
    typeof authorization === "string"
      ? authorization.trim().split(/\s+/, 2)
      : [];

  if (scheme !== "Bearer" || !token) {
    throw new UnauthorizedException("Bearer token required");
  }

  const decodedData = verifyToken(token);
  if (typeof decodedData.id !== "string") {
    throw new UnauthorizedException("Invalid token");
  }

  return postGQLService.createPost({
    content: args.content,
    userId: decodedData.id,
    privacy: args.privacy,
    allowShare: args.allowShare,
  });
}
}

export const postResolverInstance = new PostResolver();
