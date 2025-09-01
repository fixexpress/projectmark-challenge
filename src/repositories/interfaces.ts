import { Topic } from '../models/Topic';
import { Resource } from '../models/Resource';
import { User } from '../models/User';

export interface IRepository<T> {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  create(entity: T): Promise<T>;
  update(id: string, entity: T): Promise<T | null>;
  delete(id: string): Promise<boolean>;
}

export interface ITopicRepository extends IRepository<Topic> {
  findByParentId(parentId: string | null): Promise<Topic[]>;
  findWithVersions(id: string): Promise<Topic[]>;
  createVersion(topicId: string, updatedTopic: Topic): Promise<Topic>;
  findVersion(id: string, version: number): Promise<Topic | null>;
}

export interface IResourceRepository extends IRepository<Resource> {
  findByTopicId(topicId: string): Promise<Resource[]>;
}

export interface IUserRepository extends IRepository<User> {
  findByEmail(email: string): Promise<User | null>;
}
