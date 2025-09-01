import { Topic } from '../models/Topic';
import { InMemoryTopicRepository } from '../repositories/TopicRepository';
import { ConcreteEntityFactory, VersionedTopicFactory } from '../patterns/Factory';
import { TopicComposite, TopicLeaf, ITopicComponent } from '../patterns/Composite';
import { ITopicData } from '../types/interfaces';

export class TopicService {
  private topicRepository: InMemoryTopicRepository;
  private entityFactory: ConcreteEntityFactory;
  private versionedFactory: VersionedTopicFactory;

  constructor() {
    this.topicRepository = new InMemoryTopicRepository();
    this.entityFactory = new ConcreteEntityFactory();
    this.versionedFactory = new VersionedTopicFactory();
  }

  async createTopic(data: ITopicData): Promise<Topic> {
    const topic = this.entityFactory.createTopic(data);
    return this.topicRepository.create(topic);
  }

  async getTopicById(id: string): Promise<Topic | null> {
    return this.topicRepository.findById(id);
  }

  async getAllTopics(): Promise<Topic[]> {
    return this.topicRepository.findAll();
  }

  async updateTopic(id: string, data: ITopicData): Promise<Topic | null> {
    const existingTopic = await this.topicRepository.findById(id);
    if (!existingTopic) {
      return null;
    }

    const updatedTopic = this.versionedFactory.createTopic(data, existingTopic);
    return this.topicRepository.createVersion(id, updatedTopic);
  }

  async deleteTopic(id: string): Promise<boolean> {
    return this.topicRepository.delete(id);
  }

  async getTopicVersion(id: string, version: number): Promise<Topic | null> {
    return this.topicRepository.findVersion(id, version);
  }

  async getTopicVersions(id: string): Promise<Topic[]> {
    return this.topicRepository.findWithVersions(id);
  }

  async getTopicHierarchy(id: string): Promise<ITopicComponent> {
    const rootTopic = await this.topicRepository.findById(id);
    if (!rootTopic) {
      throw new Error('Topic not found');
    }

    return this.buildTopicTree(rootTopic);
  }

  private async buildTopicTree(topic: Topic): Promise<ITopicComponent> {
    const children = await this.topicRepository.findByParentId(topic.id);
    
    if (children.length === 0) {
      return new TopicLeaf(topic);
    }

    const composite = new TopicComposite(topic);
    for (const child of children) {
      const childComponent = await this.buildTopicTree(child);
      composite.add(childComponent);
    }

    return composite;
  }

  async findShortestPath(fromId: string, toId: string): Promise<string[]> {
    return this.topicRepository.findShortestPath(fromId, toId);
  }

  async getTopicsByParent(parentId: string | null): Promise<Topic[]> {
    return this.topicRepository.findByParentId(parentId);
  }

  async getRootTopics(): Promise<Topic[]> {
    return this.getTopicsByParent(null);
  }
}
