import { Types } from "mongoose";
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from "../../common/exceptions/error.exception";
import {
  IPost,
  PostPrivacyEnum,
  ReactionEnum,
} from "../../common/types/post.type";
import { NotificationType } from "../../common/types/notification.type";
import { IUser } from "../../common/types/user.type";
import { S3Service } from "../../common/service/cloud.service";
import { PostModel } from "../../database/model/post.model";
import { userModel } from "../../database/model/user.model";
import { DatabaseRepository } from "../../database/repository/database.repository";
import { notificationCenter } from "../notification/notification.service";
import { multerEnum } from "../../common/utility/multer";

export class PostService {
  private readonly postRepo = new DatabaseRepository<IPost>(PostModel);
  private readonly userRepo = new DatabaseRepository<IUser>(userModel);
  private readonly s3Service = new S3Service();

  private getUserId(userId: string | undefined): string {
    if (!userId) {
      throw new UnauthorizedException("authentication required");
    }
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException("invalid user id");
    }
    return userId;
  }

  private getPostId(postId: unknown): string {
    if (typeof postId !== "string" || !Types.ObjectId.isValid(postId)) {
      throw new BadRequestException("invalid post id");
    }
    return postId;
  }

  public async createPost(
    userId: string | undefined,
    content: string,
    file?: Express.Multer.File,
  ) {
    const ownerId = this.getUserId(userId);
    const image = file
      ? await this.s3Service.uploadBigAsset({
          file,
          storageKey: multerEnum.MemoryStorage,
          path: "posts",
          contentType: file.mimetype,
        })
      : undefined;

    const post = await this.postRepo.create({
      userId: ownerId,
      content,
      ...(image ? { image } : {}),
    });
    return post;
  }

  public async getAllPosts(userId: string | undefined) {
    const ownerId = this.getUserId(userId);
    let findAll = await this.postRepo.findAll({
      filter: { userId: ownerId },
      sort: { createdAt: -1 },
    });
    if (findAll.length < 0) {
      throw new BadRequestException("there are no posts");
    }
    return findAll;
  }

  public async getPostById(postId: string) {
    const post = await this.postRepo.findById(postId);
    if (!post) {
      throw new NotFoundException("post not found");
    }
    return post;
  }

  public async updatePost(
    userId: string | undefined,
    postId: unknown,
    content: string,
  ) {
    const ownerId = this.getUserId(userId);
    const validPostId = this.getPostId(postId);
    const post = await this.postRepo.findOne({
      filter: { _id: validPostId },
    });
    if (!post) {
      throw new NotFoundException("post not found");
    }
    if (post.userId.toString() !== ownerId) {
      throw new ForbiddenException("only the post owner can update it");
    }

    const result = await this.postRepo.updateOne(
      { _id: validPostId, userId: ownerId },
      { $set: { content } },
    );
    if (!result.matchedCount) {
      throw new NotFoundException("post not found");
    }

    const updatedPost = await this.postRepo.findOne({
      filter: { _id: validPostId },
    });
    if (!updatedPost) {
      throw new NotFoundException("post not found");
    }
    return updatedPost;
  }

  public async deletePost(userId: string | undefined, postId: unknown) {
    const ownerId = this.getUserId(userId);
    const validPostId = this.getPostId(postId);
    const post = await this.postRepo.findOne({
      filter: { _id: validPostId },
    });
    if (!post) {
      throw new NotFoundException("post not found");
    }
    if (post.userId.toString() !== ownerId) {
      throw new ForbiddenException("only the post owner can delete it");
    }

    const result = await this.postRepo.deleteOne({
      _id: validPostId,
      userId: ownerId,
    });
    if (!result.deletedCount) {
      throw new NotFoundException("post not found");
    }
    return { deletedPostId: validPostId };
  }

  public async reactToPost({
    postId,
    userId,
    reaction = ReactionEnum.LIKE,
  }: {
    postId: string;
    userId: string;
    reaction?: ReactionEnum;
  }) {
    if (!Object.values(ReactionEnum).includes(reaction)) {
      throw new BadRequestException("invalid reaction");
    }
    const ownerId = this.getUserId(userId);
    const validPostId = this.getPostId(postId);
    const post = await this.postRepo.findOne({
      filter: { _id: validPostId, isDeleted: false },
    });
    if (!post) {
      throw new NotFoundException("post is not found");
    }
    if (!post.allowReactions) {
      throw new BadRequestException("reactions are not allowed on this post");
    }
    const authorId = post.createdBy ?? post.userId;
    const isOwner = authorId.toString() === ownerId;
    if (!isOwner && post.privacy === PostPrivacyEnum.ME) {
      throw new BadRequestException("you cannot react to this post");
    }
    if (!isOwner && post.privacy === PostPrivacyEnum.FRIENDS) {
      const author = await this.userRepo.findById(
        authorId.toString(),
        "friends",
      );
      const isFriend = author?.friends?.some(
        (id) => id.toString() === ownerId,
      );
      if (!isFriend) {
        throw new BadRequestException("you cannot react to this post");
      }
    }
    const userObjectId = new Types.ObjectId(ownerId);
    const alreadyReacted = post.reactions?.some(
      (item) => item.createdBy.toString() === ownerId,
    );
    const reactionId = new Types.ObjectId();
    const baseQuery = {
      _id: validPostId,
      isDeleted: false,
      allowReactions: true,
    };
    const updatedPost = await this.postRepo.findOneAndUpdate({
      query: baseQuery,
      body: [
        {
          $set: {
            reactions: {
              $let: {
                vars: {
                  currentReactions: { $ifNull: ["$reactions", []] },
                  existingReaction: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: { $ifNull: ["$reactions", []] },
                          as: "item",
                          cond: {
                            $eq: ["$$item.createdBy", userObjectId],
                          },
                        },
                      },
                      0,
                    ],
                  },
                },
                in: {
                  $switch: {
                    branches: [
                      {
                        case: {
                          $eq: ["$$existingReaction.reaction", reaction],
                        },
                        then: {
                          $filter: {
                            input: "$$currentReactions",
                            as: "item",
                            cond: {
                              $ne: ["$$item.createdBy", userObjectId],
                            },
                          },
                        },
                      },
                      {
                        case: {
                          $ne: [
                            { $ifNull: ["$$existingReaction", null] },
                            null,
                          ],
                        },
                        then: {
                          $map: {
                            input: "$$currentReactions",
                            as: "item",
                            in: {
                              $cond: [
                                {
                                  $eq: ["$$item.createdBy", userObjectId],
                                },
                                {
                                  $mergeObjects: [
                                    "$$item",
                                    { reaction, updatedAt: "$$NOW" },
                                  ],
                                },
                                "$$item",
                              ],
                            },
                          },
                        },
                      },
                    ],
                    default: {
                      $concatArrays: [
                        "$$currentReactions",
                        [
                          {
                            _id: reactionId,
                            createdBy: userObjectId,
                            reaction,
                            createdAt: "$$NOW",
                            updatedAt: "$$NOW",
                          },
                        ],
                      ],
                    },
                  },
                },
              },
            },
            updatedAt: "$$NOW",
          },
        },
      ],
    });
    if (!updatedPost) {
      const currentPost = await this.postRepo.findOne({
        filter: { _id: validPostId, isDeleted: false },
      });
      if (!currentPost) {
        throw new NotFoundException("post is not found");
      }
      if (!currentPost.allowReactions) {
        throw new BadRequestException(
          "reactions are not allowed on this post",
        );
      }
      throw new ConflictException("post reaction changed; please retry");
    }
    if (!alreadyReacted && !isOwner && updatedPost._id) {
      await notificationCenter.create({
        recipientId: authorId.toString(),
        senderId: ownerId,
        targetId: updatedPost._id.toString(),
        targetType: "post",
        type: NotificationType.LIKE,
        title: "New reaction",
        body: "Someone reacted to your post.",
      });
    }
    return updatedPost;
  }
}
