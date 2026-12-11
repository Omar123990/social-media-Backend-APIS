import { Types } from "mongoose";
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from "../../common/exceptions/error.exception";
import { IPost } from "../../common/types/post.type";
import { S3Service } from "../../common/service/cloud.service";
import { PostModel } from "../../database/model/post.model";
import { DatabaseRepository } from "../../database/reposaiory/database.reposatory";
import { multerEnum } from "../../common/utility/multer";

export class PostService {
  private readonly postRepo = new DatabaseRepository<IPost>(PostModel);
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

  public async getPostById(postId: unknown) {
    const validPostId = this.getPostId(postId);
    const post = await this.postRepo.findOne({
      filter: { _id: validPostId },
    });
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
}
