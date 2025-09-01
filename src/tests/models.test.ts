import { Topic } from '../models/Topic';
import { User } from '../models/User';
import { Resource } from '../models/Resource';
import { UserRole, ResourceType } from '../types/interfaces';

describe('Topic Model', () => {
  test('should create a topic with initial version', () => {
    const topic = new Topic('Test Topic', 'Test content');
    
    expect(topic.name).toBe('Test Topic');
    expect(topic.content).toBe('Test content');
    expect(topic.version).toBe(1);
    expect(topic.id).toBeDefined();
    expect(topic.createdAt).toBeInstanceOf(Date);
    expect(topic.updatedAt).toBeInstanceOf(Date);
  });

  test('should create new version when updated', () => {
    const topic = new Topic('Original', 'Original content');
    const updated = topic.updateContent('Updated', 'Updated content');
    
    expect(updated.name).toBe('Updated');
    expect(updated.content).toBe('Updated content');
    expect(updated.version).toBe(2);
    expect(updated.id).toBe(topic.id);
    expect(updated.getAllVersions()).toHaveLength(2);
  });

  test('should retrieve specific version', () => {
    const topic = new Topic('Original', 'Original content');
    const updated = topic.updateContent('Updated', 'Updated content');
    
    const version1 = updated.getVersion(1);
    const version2 = updated.getVersion(2);
    
    expect(version1?.name).toBe('Original');
    expect(version2?.name).toBe('Updated');
  });

  test('should handle hierarchical structure', () => {
    const parent = new Topic('Parent', 'Parent content');
    const child = new Topic('Child', 'Child content', parent.id);
    
    expect(child.parentTopicId).toBe(parent.id);
  });

  test('should serialize to JSON correctly', () => {
    const topic = new Topic('Test', 'Content');
    const json = topic.toJSON();
    
    expect(json).toHaveProperty('id');
    expect(json).toHaveProperty('name', 'Test');
    expect(json).toHaveProperty('content', 'Content');
    expect(json).toHaveProperty('version', 1);
    expect(json).toHaveProperty('createdAt');
    expect(json).toHaveProperty('updatedAt');
  });
});

describe('User Model', () => {
  test('should create user with role permissions', () => {
    const user = new User('John Doe', 'john@example.com', UserRole.EDITOR, 'hashedpass');
    
    expect(user.name).toBe('John Doe');
    expect(user.email).toBe('john@example.com');
    expect(user.role).toBe(UserRole.EDITOR);
    expect(user.hasPermission(UserRole.VIEWER)).toBe(true);
    expect(user.hasPermission(UserRole.EDITOR)).toBe(true);
    expect(user.hasPermission(UserRole.ADMIN)).toBe(false);
  });

  test('should update user profile', () => {
    const user = new User('John', 'john@example.com', UserRole.VIEWER, 'pass');
    user.updateProfile('John Updated', 'john.updated@example.com');
    
    expect(user.name).toBe('John Updated');
    expect(user.email).toBe('john.updated@example.com');
  });

  test('should update user role', () => {
    const user = new User('John', 'john@example.com', UserRole.VIEWER, 'pass');
    user.updateRole(UserRole.ADMIN);
    
    expect(user.role).toBe(UserRole.ADMIN);
    expect(user.hasPermission(UserRole.ADMIN)).toBe(true);
  });
});

describe('Resource Model', () => {
  test('should create resource with topic association', () => {
    const topicId = 'topic-123';
    const resource = new Resource(
      topicId,
      'https://example.com',
      'Test resource',
      ResourceType.ARTICLE
    );
    
    expect(resource.topicId).toBe(topicId);
    expect(resource.url).toBe('https://example.com');
    expect(resource.description).toBe('Test resource');
    expect(resource.type).toBe(ResourceType.ARTICLE);
  });

  test('should update resource properties', () => {
    const resource = new Resource(
      'topic-123',
      'https://example.com',
      'Original',
      ResourceType.ARTICLE
    );
    
    resource.update('https://updated.com', 'Updated description', ResourceType.VIDEO);
    
    expect(resource.url).toBe('https://updated.com');
    expect(resource.description).toBe('Updated description');
    expect(resource.type).toBe(ResourceType.VIDEO);
  });
});
