import { 
  ConcreteEntityFactory, 
  VersionedTopicFactory 
} from '../patterns/Factory';
import { 
  PermissionContext,
  ViewerPermissionStrategy,
  EditorPermissionStrategy,
  AdminPermissionStrategy
} from '../patterns/Strategy';
import { 
  TopicComposite, 
  TopicLeaf 
} from '../patterns/Composite';
import { Topic } from '../models/Topic';
import { UserRole } from '../types/interfaces';

describe('Design Patterns Tests', () => {
  describe('Factory Pattern', () => {
    it('should create entities using factory', () => {
      const factory = new ConcreteEntityFactory();
      
      const topicData = {
        name: 'Test Topic',
        content: 'Test content'
      };

      const topic = factory.createTopic(topicData);
      
      expect(topic.name).toBe('Test Topic');
      expect(topic.content).toBe('Test content');
      expect(topic.version).toBe(1);
    });

    it('should create versioned topics', () => {
      const factory = new VersionedTopicFactory();
      const original = new Topic('Original', 'Original content');
      
      const updateData = {
        name: 'Updated',
        content: 'Updated content'
      };

      const updated = factory.createTopic(updateData, original);
      
      expect(updated.name).toBe('Updated');
      expect(updated.version).toBe(2);
      expect(updated.id).toBe(original.id);
    });
  });

  describe('Strategy Pattern', () => {
    it('should implement viewer permissions', () => {
      const strategy = new ViewerPermissionStrategy();
      
      expect(strategy.canRead()).toBe(true);
      expect(strategy.canWrite()).toBe(false);
      expect(strategy.canDelete()).toBe(false);
      expect(strategy.canManageUsers()).toBe(false);
    });

    it('should implement editor permissions', () => {
      const strategy = new EditorPermissionStrategy();
      
      expect(strategy.canRead()).toBe(true);
      expect(strategy.canWrite()).toBe(true);
      expect(strategy.canDelete()).toBe(false);
      expect(strategy.canManageUsers()).toBe(false);
    });

    it('should implement admin permissions', () => {
      const strategy = new AdminPermissionStrategy();
      
      expect(strategy.canRead()).toBe(true);
      expect(strategy.canWrite()).toBe(true);
      expect(strategy.canDelete()).toBe(true);
      expect(strategy.canManageUsers()).toBe(true);
    });

    it('should use context to determine permissions', () => {
      const adminContext = new PermissionContext({
        userId: 'admin-id',
        userRole: UserRole.ADMIN
      });

      const viewerContext = new PermissionContext({
        userId: 'viewer-id',
        userRole: UserRole.VIEWER
      });

      expect(adminContext.canDelete()).toBe(true);
      expect(viewerContext.canDelete()).toBe(false);
    });
  });

  describe('Composite Pattern', () => {
    it('should create leaf components', () => {
      const topic = new Topic('Leaf Topic', 'Leaf content');
      const leaf = new TopicLeaf(topic);
      
      expect(leaf.name).toBe('Leaf Topic');
      expect(leaf.getSize()).toBe(1);
      expect(leaf.display()).toContain('Leaf Topic');
    });

    it('should create composite components', () => {
      const parentTopic = new Topic('Parent', 'Parent content');
      const childTopic1 = new Topic('Child 1', 'Child 1 content');
      const childTopic2 = new Topic('Child 2', 'Child 2 content');

      const composite = new TopicComposite(parentTopic);
      const child1 = new TopicLeaf(childTopic1);
      const child2 = new TopicLeaf(childTopic2);

      composite.add(child1);
      composite.add(child2);

      expect(composite.getSize()).toBe(3); // 1 parent + 2 children
      expect(composite.getChildren()).toHaveLength(2);
    });

    it('should display hierarchy correctly', () => {
      const parentTopic = new Topic('Programming', 'Programming concepts');
      const childTopic = new Topic('JavaScript', 'JS programming');

      const composite = new TopicComposite(parentTopic);
      const child = new TopicLeaf(childTopic);
      
      composite.add(child);

      const display = composite.display();
      expect(display).toContain('Programming');
      expect(display).toContain('JavaScript');
    });

    it('should remove children correctly', () => {
      const parentTopic = new Topic('Parent', 'Parent content');
      const childTopic = new Topic('Child', 'Child content');

      const composite = new TopicComposite(parentTopic);
      const child = new TopicLeaf(childTopic);

      composite.add(child);
      expect(composite.getChildren()).toHaveLength(1);

      composite.remove(child);
      expect(composite.getChildren()).toHaveLength(0);
    });
  });
});
