import {
  Model,
  PopulateOptions,
  QueryFilter,
  SortOrder,
  UpdateQuery,
  UpdateWithAggregationPipeline,
} from "mongoose";
import { IUser } from "../../common/types/user.type";
import { ConflictException } from "../../common/exceptions/error.exception";

export class DatabaseRepository<TRaw> {
  private readonly model: Model<TRaw>;
  constructor(model: Model<TRaw>) {
    this.model = model;
  }

  create(data: TRaw): Promise<TRaw> {
    return this.model.create(data);
  }
  findOne({
    filter,
    select,
    populate,
  }: {
    filter: QueryFilter<TRaw>;
    select?: string | null;
    populate?: PopulateOptions | PopulateOptions[] | undefined;
  }) {
    let query = this.model.findOne(filter);
    if (select) {
      query = query.select(select);
    }
    if (populate) {
      query = query.populate(populate);
    }
    return query;
  }
  findAll({
    filter,
    select,
    populate,
    sort,
  }: {
    filter: QueryFilter<TRaw>;
    select?: string | null;
    populate?: PopulateOptions | PopulateOptions[] | undefined;
    sort?: Record<string, SortOrder>;
  }) {
    let query = this.model.find(filter);
    if (select) {
      query = query.select(select);
    }
    if (populate) {
      query = query.populate(populate);
    }
    if (sort) {
      query = query.sort(sort);
    }
    return query;
  }
  findById(
    id: string,
    select?: string | null,
    populate?: PopulateOptions | PopulateOptions[] | undefined,
  ) {
    let query = this.model.findById(id);
    if (select) {
      query = query.select(select);
    }
    if (populate) {
      query = query.populate(populate);
    }
    return query;
  }
  updateOne(query: QueryFilter<TRaw>, body: UpdateQuery<TRaw>) {
    return this.model.updateOne(query, body);
  }
  deleteOne(query: QueryFilter<TRaw>) {
    return this.model.deleteOne(query);
  }
  deleteMany(query: QueryFilter<TRaw>) {
    return this.model.deleteMany(query);
  }
  findOneAndUpdate({
    query,
    body,
  }: {
    query: QueryFilter<TRaw>;
    body: UpdateQuery<TRaw> | UpdateWithAggregationPipeline;
  }) {
    return this.model.findOneAndUpdate(query, body, {
      new: true,
      runValidators: true,
    });
  }
}
