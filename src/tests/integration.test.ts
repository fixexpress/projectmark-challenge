import { UserService } from '../services/UserService';
import { ResourceService } from '../services/ResourceService';
import { UserRole, ResourceType } from '../types/interfaces';

describe('UserService Integration Tests', () => {
  let userService: UserService;

  beforeEach(() => {
    userService = new UserService();
  });

  it('should register and authenticate user', async () => {
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: UserRole.EDITOR
    };

    const user = await userService.createUser(userData);
    expect(user.email).toBe('test@example.com');

    const authenticatedUser = await userService.authenticateUser('test@example.com', 'password123');
    expect(authenticatedUser).toBeTruthy();
    expect(authenticatedUser?.id).toBe(user.id);
  });

  it('should prevent duplicate email registration', async () => {
    const userData = {
      name: 'Test User',
      email: 'duplicate@example.com',
      password: 'password123',
      role: UserRole.EDITOR
    };

    await userService.createUser(userData);
    
    await expect(userService.createUser(userData))
      .rejects.toThrow('User with this email already exists');
  });

  it('should handle role permissions correctly', async () => {
    const adminData = {
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123',
      role: UserRole.ADMIN
    };

    const viewerData = {
      name: 'Viewer User',  
      email: 'viewer@example.com',
      password: 'password123',
      role: UserRole.VIEWER
    };

    const admin = await userService.createUser(adminData);
    const viewer = await userService.createUser(viewerData);

    expect(admin.hasPermission(UserRole.ADMIN)).toBe(true);
    expect(viewer.hasPermission(UserRole.ADMIN)).toBe(false);
    expect(viewer.hasPermission(UserRole.VIEWER)).toBe(true);
  });
});

describe('ResourceService Integration Tests', () => {
  let resourceService: ResourceService;

  beforeEach(() => {
    resourceService = new ResourceService();
  });

  it('should create and retrieve resources', async () => {
    const resourceData = {
      topicId: 'topic-123',
      url: 'https://example.com/resource',
      description: 'Test resource',
      type: ResourceType.ARTICLE
    };

    const resource = await resourceService.createResource(resourceData);
    expect(resource.url).toBe('https://example.com/resource');

    const retrieved = await resourceService.getResourceById(resource.id);
    expect(retrieved?.id).toBe(resource.id);
  });

  it('should find resources by topic ID', async () => {
    const topicId = 'topic-456';
    
    const resource1 = await resourceService.createResource({
      topicId,
      url: 'https://example.com/1',
      description: 'Resource 1',
      type: ResourceType.VIDEO
    });

    const resource2 = await resourceService.createResource({
      topicId,
      url: 'https://example.com/2', 
      description: 'Resource 2',
      type: ResourceType.PDF
    });

    const topicResources = await resourceService.getResourcesByTopicId(topicId);
    
    expect(topicResources).toHaveLength(2);
    expect(topicResources.map(r => r.id)).toContain(resource1.id);
    expect(topicResources.map(r => r.id)).toContain(resource2.id);
  });

  it('should update resource properties', async () => {
    const originalData = {
      topicId: 'topic-789',
      url: 'https://original.com',
      description: 'Original description',
      type: ResourceType.ARTICLE
    };

    const resource = await resourceService.createResource(originalData);
    
    const updateData = {
      topicId: 'topic-789',
      url: 'https://updated.com',
      description: 'Updated description',
      type: ResourceType.VIDEO
    };

    const updated = await resourceService.updateResource(resource.id, updateData);
    
    expect(updated?.url).toBe('https://updated.com');
    expect(updated?.description).toBe('Updated description');
    expect(updated?.type).toBe(ResourceType.VIDEO);
  });
});
