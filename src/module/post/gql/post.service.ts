import { Model } from "mongoose";
import { IPost, PostPrivacyEnum } from "../../../common/types/post.type";
import {
  BadRequestException,
  NotFoundException,
} from "../../../common/exceptions/error.exception";
import { PostModel } from "../../../database/model/post.model";

export class PostService {
  private postModel: Model<IPost>;
  constructor() {
    this.postModel = PostModel;
  }

  async getOnePost(postId: string) {
    let postData = await this.postModel.findById(postId);
    if (!postData) {
      throw new NotFoundException("post not found");
    }
    return postData;
  }
  async createPost(data: {
    content: string;
    userId: string;
    privacy: PostPrivacyEnum;
    allowShare: boolean;
  }) {
    let addPost = await this.postModel.create(data);
    if (!addPost) {
      throw new BadRequestException("can't post");
    }
    return "post created successfully";
  }
}

export const postGQLService = new PostService();
