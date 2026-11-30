import { Types } from "mongoose";
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from "../../common/exceptions/error.exception";
import { IComment } from "../../common/types/comment.type";
import { IPost } from "../../common/types/post.type";
import { CommentModel } from "../../database/model/comment.model";
import { PostModel } from "../../database/model/post.model";
import { DatabaseRepository } from "../../database/reposaiory/database.reposatory";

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

    return this.commentRepo.create({
      postId: validPostId,
      userId: ownerId,
      content,
    } as IComment);
  }

  public async getPostComments(postId: unknown) {
    const validPostId = this.getObjectId(postId, "post");
    const post = await this.postRepo.findOne({
      filter: { _id: validPostId },
    });
    if (!post) {
      throw new NotFoundException("post not found");
    }
    return this.commentRepo.findAll({
      filter: { postId: validPostId },
      sort: { createdAt: 1 },
    });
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
    let result;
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
      result = await this.commentRepo.deleteOne({
        _id: validCommentId,
        postId: comment.postId,
      });
    } else {
      result = await this.commentRepo.deleteOne({
        _id: validCommentId,
        userId: requesterId,
      });
    }

    if (!result.deletedCount) {
      throw new NotFoundException("comment not found");
    }
    return { deletedCommentId: validCommentId };
  }
}
