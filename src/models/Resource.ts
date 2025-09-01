import { BaseEntity } from './BaseEntity';
import { ResourceType } from '../types/interfaces';
import { generateId } from '../utils/id-generator';

export class Resource extends BaseEntity {
  public topicId: string;
  public url: string;
  public description: string;
  public type: ResourceType;

  constructor(
    topicId: string,
    url: string,
    description: string,
    type: ResourceType,
    id?: string
  ) {
    super(id || generateId());
    this.topicId = topicId;
    this.url = url;
    this.description = description;
    this.type = type;
  }

  public update(url: string, description: string, type: ResourceType): void {
    this.url = url;
    this.description = description;
    this.type = type;
    this.updateTimestamp();
  }

  public clone(): Resource {
    return new Resource(
      this.topicId,
      this.url,
      this.description,
      this.type,
      this.id
    );
  }

  public toJSON(): Record<string, unknown> {
    return {
      id: this.id,
      topicId: this.topicId,
      url: this.url,
      description: this.description,
      type: this.type,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}
