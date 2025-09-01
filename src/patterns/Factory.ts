import { Topic } from '../models/Topic';
import { Resource } from '../models/Resource';
import { User } from '../models/User';
import { ITopicData, IResourceData, IUserData } from '../types/interfaces';

export abstract class EntityFactory {
  abstract createTopic(data: ITopicData): Topic;
  abstract createResource(data: IResourceData): Resource;
  abstract createUser(data: IUserData): User;
}

export class ConcreteEntityFactory extends EntityFactory {
  createTopic(data: ITopicData): Topic {
    return new Topic(
      data.name,
      data.content,
      data.parentTopicId
    );
  }

  createResource(data: IResourceData): Resource {
    return new Resource(
      data.topicId,
      data.url,
      data.description,
      data.type
    );
  }

  createUser(data: IUserData): User {
    return new User(
      data.name,
      data.email,
      data.role,
      data.password
    );
  }
}

export class VersionedTopicFactory extends EntityFactory {
  createTopic(data: ITopicData, originalTopic?: Topic): Topic {
    if (originalTopic) {
      return originalTopic.updateContent(data.name, data.content);
    }
    return new Topic(data.name, data.content, data.parentTopicId);
  }

  createResource(data: IResourceData): Resource {
    return new Resource(
      data.topicId,
      data.url,
      data.description,
      data.type
    );
  }

  createUser(data: IUserData): User {
    return new User(
      data.name,
      data.email,
      data.role,
      data.password
    );
  }
}
