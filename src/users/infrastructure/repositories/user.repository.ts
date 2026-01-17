import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User } from '../../domain/entities/user.entity';
import { UserRepository } from '../../domain/interfaces/user.repository.interface';
import { UserDocument } from '../schemas/user.schema';
import { FollowDocument } from '../schemas/follow.schema';
import { Follow } from 'src/users/domain/entities/follow.entity';
import { Type } from 'typescript';

@Injectable()
export class UserMongoRepository implements UserRepository {
  private readonly logger = new Logger(UserMongoRepository.name);
  constructor(
    @InjectModel('User') private userModel: Model<UserDocument>,
    @InjectModel('Follow') private followModel: Model<FollowDocument>,
  ) {}

  async create(user: User): Promise<User> {
    const createdUser = await this.userModel.create(user);

    return this.toEntity(createdUser);
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.userModel.findById(id).exec();
    return user ? this.toEntity(user) : null;
  }

  async findByPhoneNumber(phoneNumber: string): Promise<User | null> {
    const user = await this.userModel.findOne({ phoneNumber }).exec();
    return user ? this.toEntity(user) : null;
  }

  async findByRole(role: string): Promise<User[]> {
    const users = await this.userModel.find({ role }).exec();
    return users.map(this.toEntity);
  }

  async update(id: string, user: Partial<User>): Promise<User | null> {
    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, user, { new: true })
      .exec();
    return updatedUser ? this.toEntity(updatedUser) : null;
  }

  async delete(id: string): Promise<void> {
    await this.userModel.findByIdAndDelete(id).exec();
  }
  async filter(filters: {
    role?: string;
    isVerified?: boolean;
    competencies?: string[];
  }): Promise<User[]> {
    try {
      const query: any = {};

      if (filters.role) {
        query.role = filters.role;
      }

      if (filters.isVerified !== undefined) {
        query.isVerified = filters.isVerified;
      }

      if (filters.competencies && filters.competencies.length > 0) {
        query.competencies = { $all: filters.competencies };
      }

      const users = await this.userModel.find(query).exec();
      return users.map(this.toEntity);
    } catch (error) {
      throw new Error(`Failed to filter users: ${error.message}`);
    }
  }

  async follow(follow: Follow): Promise<Follow> {
    try {
      const followData = {
        followerId: follow.followerId,
        followedId: follow.followedId,
      };

      this.logger.debug(
        `Creating follow relationship: ${JSON.stringify(followData)}`,
      );
      const createdFollow = await this.followModel.create(followData);
      this.logger.debug(
        `Created follow document: ${JSON.stringify(createdFollow)}`,
      );
      return this.toFollowEntity(createdFollow);
    } catch (error) {
      this.logger.error(
        `Failed to create follow relationship: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to create follow relationship: ${error.message}`);
    }
  }

  async unfollow(followerId: string, followedId: string): Promise<void> {
    try {
      await this.followModel.deleteOne({ followerId, followedId }).exec();
      this.logger.debug(
        `Deleted follow relationship between ${followerId} and ${followedId}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to delete follow relationship: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to delete follow relationship: ${error.message}`);
    }
  }

  async getFollowedClients(followerId: string): Promise<string[]> {
    try {
      const follows = await this.followModel.find({ followerId }).exec();
      const followedIds = follows.map((follow) => follow.followedId);
      this.logger.debug(
        `Found followed clients for runner ${followerId}: ${JSON.stringify(
          followedIds,
        )}`,
      );
      return followedIds;
    } catch (error) {
      this.logger.error(
        `Failed to find followed clients for runner ${followerId}: ${error.message}`,
        error.stack,
      );
      throw new Error(
        `Failed to find followed clients for runner ${followerId}: ${error.message}`,
      );
    }
  }

  async isFollowing(followerId: string, followedId: string): Promise<boolean> {
    try {
      const follow = await this.followModel
        .findOne({ followerId, followedId })
        .exec();
      return !!follow;
    } catch (error) {
      this.logger.error(
        `Failed to check follow relationship: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to check follow relationship: ${error.message}`);
    }
  }

  private toFollowEntity(doc: FollowDocument): Follow {
    return new Follow(
      (doc._id as Types.ObjectId).toString(),
      doc.followerId,
      doc.followedId,
      doc.createdAt,
      doc.updatedAt,
    );
  }
  private toEntity(doc: UserDocument): User {
    return new User(
      doc.phoneNumber,
      doc.role,
      doc._id.toString(),
      doc.email,
      doc.firstName,
      doc.lastName,
      doc.competencies,
      doc.identityDocument,
      doc.isVerified,
    );
  }
}
