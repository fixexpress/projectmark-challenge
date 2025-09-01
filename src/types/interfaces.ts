export interface IEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IVersionable<T> {
  version: number;
  getVersion(version: number): T | null;
  getAllVersions(): T[];
  createNewVersion(): T;
}

export interface IHierarchical<T> {
  parentId?: string;
  getParent(): T | null;
  getChildren(): T[];
  getAncestors(): T[];
  getDescendants(): T[];
}

export interface IPermissionContext {
  userId: string;
  userRole: UserRole;
}

export enum UserRole {
  ADMIN = 'Admin',
  EDITOR = 'Editor',
  VIEWER = 'Viewer'
}

export enum ResourceType {
  VIDEO = 'video',
  ARTICLE = 'article',
  PDF = 'pdf',
  DOCUMENT = 'document'
}

export interface ITopicData {
  name: string;
  content: string;
  parentTopicId?: string;
}

export interface IResourceData {
  topicId: string;
  url: string;
  description: string;
  type: ResourceType;
}

export interface IUserData {
  name: string;
  email: string;
  role: UserRole;
  password: string;
}
