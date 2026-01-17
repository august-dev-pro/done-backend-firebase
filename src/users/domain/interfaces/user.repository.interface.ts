import { Follow } from '../entities/follow.entity';
import { User } from '../entities/user.entity';

export interface UserRepository {
  create(user: User): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByPhoneNumber(phoneNumber: string): Promise<User | null>;
  findByRole(role: string): Promise<User[]>;
  update(id: string, user: Partial<User>): Promise<User | null>;
  delete(id: string): Promise<void>;
  filter(filters: {
    role?: string;
    isVerified?: boolean;
    competencies?: string[];
  }): Promise<User[]>;

  follow(follow: Follow): Promise<Follow>;
  unfollow(followerId: string, followedId: string): Promise<void>;
  getFollowedClients(followerId: string): Promise<string[]>;
  isFollowing(followerId: string, followedId: string): Promise<boolean>;
}
