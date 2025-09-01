import { BaseEntity } from './BaseEntity';
import { IVersionable, IHierarchical } from '../types/interfaces';
import { generateId } from '../utils/id-generator';

export class Topic extends BaseEntity implements IVersionable<Topic>, IHierarchical<Topic> {
  public name: string;
  public content: string;
  public version: number;
  public parentTopicId?: string;
  private versions: Topic[] = [];

  constructor(
    name: string,
    content: string,
    parentTopicId?: string,
    id?: string,
    version: number = 1
  ) {
    super(id || generateId());
    this.name = name;
    this.content = content;
    this.parentTopicId = parentTopicId;
    this.version = version;
    this.versions.push(this);
  }

  public updateContent(name: string, content: string): Topic {
    this.updateTimestamp();
    const newVersion = new Topic(
      name,
      content,
      this.parentTopicId,
      this.id,
      this.version + 1
    );
    newVersion.versions = [...this.versions, newVersion];
    return newVersion;
  }

  public getVersion(version: number): Topic | null {
    return this.versions.find(v => v.version === version) || null;
  }

  public getAllVersions(): Topic[] {
    return [...this.versions];
  }

  public createNewVersion(): Topic {
    return this.updateContent(this.name, this.content);
  }

  public getParent(): Topic | null {
    return null; // Will be implemented by repository
  }

  public getChildren(): Topic[] {
    return []; // Will be implemented by repository
  }

  public getAncestors(): Topic[] {
    return []; // Will be implemented by repository
  }

  public getDescendants(): Topic[] {
    return []; // Will be implemented by repository
  }

  public clone(): Topic {
    const cloned = new Topic(
      this.name,
      this.content,
      this.parentTopicId,
      this.id,
      this.version
    );
    cloned.versions = [...this.versions];
    return cloned;
  }

  public toJSON(): Record<string, unknown> {
    return {
      id: this.id,
      name: this.name,
      content: this.content,
      version: this.version,
      parentTopicId: this.parentTopicId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}
