import { Types } from "mongoose";
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from "../../common/exceptions/error.exception";
import {
  CommentTreeNode,
  IComment,
} from "../../common/types/comment.type";
import { NotificationType } from "../../common/types/notification.type";
import { IPost } from "../../common/types/post.type";
import { notificationCenter } from "../notification/notification.service";
import { CommentModel } from "../../database/model/comment.model";
import { PostModel } from "../../database/model/post.model";
import { DatabaseRepository } from "../../database/repository/database.repository";

export class CommentService {
  private readonly commentRepo = new DatabaseRepository<IComment>(
    CommentModel,
  );
  private readonly postRepo = new DatabaseRepository<IPost>(PostModel);

  private getUserId(userId: string | undefined): string {
    if (!userId) {
      throw new UnauthorizedException("authentication required");
    }
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException("invalid user id");
    }
    return userId;
  }

  private getObjectId(id: unknown, label: string): string {
    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`invalid ${label} id`);
    }
    return id;
  }

  public async createComment(
    userId: string | undefined,
    postId: unknown,
    content: string,
  ) {
    const ownerId = this.getUserId(userId);
    const validPostId = this.getObjectId(postId, "post");
    const post = await this.postRepo.findOne({
      filter: { _id: validPostId },
    });
    if (!post) {
      throw new NotFoundException("post not found");
    }
    if (post.isDeleted) {
      throw new NotFoundException("post not found");
    }
    if (post.allowComment === false) {
      throw new BadRequestException("comments are not allowed on this post");
    }

    const comment = await this.commentRepo.create({
      postId: validPostId,
      userId: ownerId,
      content,
    });
    const postOwnerId = (post.createdBy ?? post.userId).toString();
    if (postOwnerId !== ownerId && comment._id) {
      await notificationCenter.create({
        recipientId: postOwnerId,
        senderId: ownerId,
        targetId: comment._id.toString(),
        targetType: "comment",
        type: NotificationType.COMMENT,
        title: "New comment",
        body: "Someone commented on your post.",
      });
    }
    return comment;
  }

  public async createReply(
    userId: string | undefined,
    commentId: unknown,
    content: string,
  ) {
    const ownerId = this.getUserId(userId);
    const parentCommentId = this.getObjectId(commentId, "comment");
    const parentComment = await this.commentRepo.findOne({
      filter: { _id: parentCommentId },
    });
    if (!parentComment) {
      throw new NotFoundException("comment not found");
    }
    const post = await this.postRepo.findOne({
      filter: { _id: parentComment.postId, isDeleted: false },
    });
    if (!post) {
      throw new NotFoundException("post not found");
    }
    if (post.allowComment === false) {
      throw new BadRequestException("comments are not allowed on this post");
    }

    const reply = await this.commentRepo.create({
      postId: parentComment.postId,
      userId: ownerId,
      parentCommentId,
      content,
    });
    const recipientId = parentComment.userId.toString();
    if (recipientId !== ownerId && reply._id) {
      await notificationCenter.create({
        recipientId,
        senderId: ownerId,
        targetId: reply._id.toString(),
        targetType: "comment",
        type: NotificationType.COMMENT_REPLY,
        title: "New reply",
        body: "Someone replied to your comment.",
      });
    }
    return reply;
  }

  public async getPostComments(postId: unknown) {
    const validPostId = this.getObjectId(postId, "post");
    const post = await this.postRepo.findOne({
      filter: { _id: validPostId },
    });
    if (!post) {
      throw new NotFoundException("post not found");
    }
    const comments = await this.commentRepo.findAll({
      filter: { postId: validPostId },
      sort: { createdAt: 1 },
    });
    const nodes: CommentTreeNode[] = comments.map((comment) => ({
      ...comment.toObject(),
      replies: [],
    }));
    const nodesById = new Map(
      nodes.map((comment) => [comment._id?.toString() ?? "", comment]),
    );
    const rootComments: CommentTreeNode[] = [];
    for (const comment of nodes) {
      const parentId = comment.parentCommentId?.toString();
      const parent = parentId ? nodesById.get(parentId) : undefined;
      if (parent) {
        parent.replies.push(comment);
      } else {
        rootComments.push(comment);
      }
    }
    return rootComments;
  }

  public async getCommentById(commentId: unknown) {
    const validCommentId = this.getObjectId(commentId, "comment");
    const comment = await this.commentRepo.findOne({
      filter: { _id: validCommentId },
    });
    if (!comment) {
      throw new NotFoundException("comment not found");
    }
    return comment;
  }

  public async updateComment(
    userId: string | undefined,
    commentId: unknown,
    content: string,
  ) {
    const ownerId = this.getUserId(userId);
    const validCommentId = this.getObjectId(commentId, "comment");
    const comment = await this.commentRepo.findOne({
      filter: { _id: validCommentId },
    });
    if (!comment) {
      throw new NotFoundException("comment not found");
    }
    if (comment.userId.toString() !== ownerId) {
      throw new ForbiddenException("only the comment owner can update it");
    }

    const result = await this.commentRepo.updateOne(
      { _id: validCommentId, userId: ownerId },
      { $set: { content } },
    );
    if (!result.matchedCount) {
      throw new NotFoundException("comment not found");
    }

    const updatedComment = await this.commentRepo.findOne({
      filter: { _id: validCommentId },
    });
    if (!updatedComment) {
      throw new NotFoundException("comment not found");
    }
    return updatedComment;
  }

  public async deleteComment(userId: string | undefined, commentId: unknown) {
    const requesterId = this.getUserId(userId);
    const validCommentId = this.getObjectId(commentId, "comment");
    const comment = await this.commentRepo.findOne({
      filter: { _id: validCommentId },
    });
    if (!comment) {
      throw new NotFoundException("comment not found");
    }

    const isCommentOwner = comment.userId.toString() === requesterId;
    if (!isCommentOwner) {
      const post = await this.postRepo.findOne({
        filter: { _id: comment.postId },
      });
      if (!post) {
        throw new NotFoundException("post not found");
      }
      if (post.userId.toString() !== requesterId) {
        throw new ForbiddenException(
          "only the comment owner or post owner can delete it",
        );
      }
    }

    const commentIds = [validCommentId];
    let parentIds = [validCommentId];
    while (parentIds.length > 0) {
      const children = await this.commentRepo.findAll({
        filter: {
          postId: comment.postId,
          parentCommentId: { $in: parentIds },
        },
        select: "_id",
      });
      const childIds = children
        .map((child) => child._id?.toString())
        .filter((id): id is string => Boolean(id) && !commentIds.includes(id));
      if (childIds.length === 0) {
        break;
      }
      commentIds.push(...childIds);
      parentIds = childIds;
    }
    const result = await this.commentRepo.deleteMany({
      _id: { $in: commentIds },
      postId: comment.postId,
    });
    if (!result.deletedCount) {
      throw new NotFoundException("comment not found");
    }
    return {
      deletedCommentId: validCommentId,
      deletedReplyCount: commentIds.length - 1,
    };
  }
}
