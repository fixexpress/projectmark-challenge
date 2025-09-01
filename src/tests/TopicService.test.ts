import { TopicService } from '../services/TopicService';
import { ITopicData } from '../types/interfaces';

describe('TopicService', () => {
  let topicService: TopicService;

  beforeEach(() => {
    topicService = new TopicService();
  });

  it('should create a new topic', async () => {
    const topicData: ITopicData = {
      name: 'Test Topic',
      content: 'Test content'
    };

    const topic = await topicService.createTopic(topicData);
    
    expect(topic.name).toBe('Test Topic');
    expect(topic.content).toBe('Test content');
    expect(topic.version).toBe(1);
  });

  it('should retrieve topic by id', async () => {
    const topicData: ITopicData = {
      name: 'Test Topic',
      content: 'Test content'
    };

    const createdTopic = await topicService.createTopic(topicData);
    const retrievedTopic = await topicService.getTopicById(createdTopic.id);
    
    expect(retrievedTopic).toBeDefined();
    expect(retrievedTopic?.id).toBe(createdTopic.id);
  });

  it('should update topic and create new version', async () => {
    const topicData: ITopicData = {
      name: 'Original Topic',
      content: 'Original content'
    };

    const originalTopic = await topicService.createTopic(topicData);
    
    const updateData: ITopicData = {
      name: 'Updated Topic',
      content: 'Updated content'
    };

    const updatedTopic = await topicService.updateTopic(originalTopic.id, updateData);
    
    expect(updatedTopic).toBeDefined();
    expect(updatedTopic?.name).toBe('Updated Topic');
    expect(updatedTopic?.version).toBe(2);
  });

  it('should retrieve all versions of a topic', async () => {
    const topicData: ITopicData = {
      name: 'Original Topic',
      content: 'Original content'
    };

    const originalTopic = await topicService.createTopic(topicData);
    await topicService.updateTopic(originalTopic.id, {
      name: 'Updated Topic',
      content: 'Updated content'
    });

    const versions = await topicService.getTopicVersions(originalTopic.id);
    
    expect(versions).toHaveLength(2);
    expect(versions[0].version).toBe(1);
    expect(versions[1].version).toBe(2);
  });

  it('should create hierarchical topics', async () => {
    const parentData: ITopicData = {
      name: 'Parent Topic',
      content: 'Parent content'
    };

    const parent = await topicService.createTopic(parentData);
    
    const childData: ITopicData = {
      name: 'Child Topic',
      content: 'Child content',
      parentTopicId: parent.id
    };

    const child = await topicService.createTopic(childData);
    
    expect(child.parentTopicId).toBe(parent.id);
  });

  it('should find shortest path between topics', async () => {
    // Create a simple hierarchy: A -> B -> C
    const topicA = await topicService.createTopic({ name: 'A', content: 'Content A' });
    const topicB = await topicService.createTopic({ 
      name: 'B', 
      content: 'Content B', 
      parentTopicId: topicA.id 
    });
    const topicC = await topicService.createTopic({ 
      name: 'C', 
      content: 'Content C', 
      parentTopicId: topicB.id 
    });

    const path = await topicService.findShortestPath(topicA.id, topicC.id);
    
    expect(path).toHaveLength(3);
    expect(path[0]).toBe(topicA.id);
    expect(path[2]).toBe(topicC.id);
  });

  it('should get topic hierarchy', async () => {
    const parent = await topicService.createTopic({ name: 'Parent', content: 'Parent content' });
    const child1 = await topicService.createTopic({ 
      name: 'Child 1', 
      content: 'Child 1 content', 
      parentTopicId: parent.id 
    });
    const child2 = await topicService.createTopic({ 
      name: 'Child 2', 
      content: 'Child 2 content', 
      parentTopicId: parent.id 
    });

    const hierarchy = await topicService.getTopicHierarchy(parent.id);
    
    expect(hierarchy.getSize()).toBeGreaterThan(1);
    expect(hierarchy.name).toBe('Parent');
  });
});
