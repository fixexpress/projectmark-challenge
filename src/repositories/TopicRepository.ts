import { Topic } from '../models/Topic';
import { ITopicRepository } from './interfaces';

export class InMemoryTopicRepository implements ITopicRepository {
  private topics: Map<string, Topic[]> = new Map(); // id -> versions array

  async findById(id: string): Promise<Topic | null> {
    const versions = this.topics.get(id);
    if (!versions || versions.length === 0) {
      return null;
    }
    return versions[versions.length - 1]; // Return latest version
  }

  async findAll(): Promise<Topic[]> {
    const latestTopics: Topic[] = [];
    for (const versions of this.topics.values()) {
      if (versions.length > 0) {
        latestTopics.push(versions[versions.length - 1]);
      }
    }
    return latestTopics;
  }

  async create(topic: Topic): Promise<Topic> {
    const existingVersions = this.topics.get(topic.id) || [];
    existingVersions.push(topic);
    this.topics.set(topic.id, existingVersions);
    return topic;
  }

  async update(id: string, updatedTopic: Topic): Promise<Topic | null> {
    const currentTopic = await this.findById(id);
    if (!currentTopic) {
      return null;
    }

    const newVersion = currentTopic.updateContent(
      updatedTopic.name,
      updatedTopic.content
    );

    return this.createVersion(id, newVersion);
  }

  async delete(id: string): Promise<boolean> {
    return this.topics.delete(id);
  }

  async findByParentId(parentId: string | null): Promise<Topic[]> {
    const allTopics = await this.findAll();
    return allTopics.filter(topic => topic.parentTopicId === parentId);
  }

  async findWithVersions(id: string): Promise<Topic[]> {
    return this.topics.get(id) || [];
  }

  async createVersion(topicId: string, updatedTopic: Topic): Promise<Topic> {
    const existingVersions = this.topics.get(topicId) || [];
    existingVersions.push(updatedTopic);
    this.topics.set(topicId, existingVersions);
    return updatedTopic;
  }

  async findVersion(id: string, version: number): Promise<Topic | null> {
    const versions = this.topics.get(id);
    if (!versions) {
      return null;
    }
    return versions.find(v => v.version === version) || null;
  }

  async findTopicHierarchy(topicId: string): Promise<Topic[]> {
    const result: Topic[] = [];
    const visited = new Set<string>();

    const traverse = async (id: string): Promise<void> => {
      if (visited.has(id)) return;
      visited.add(id);

      const topic = await this.findById(id);
      if (topic) {
        result.push(topic);
        const children = await this.findByParentId(id);
        for (const child of children) {
          await traverse(child.id);
        }
      }
    };

    await traverse(topicId);
    return result;
  }

  async findShortestPath(fromId: string, toId: string): Promise<string[]> {
    if (fromId === toId) {
      return [fromId];
    }

    const visited = new Set<string>();
    const queue: { id: string; path: string[] }[] = [{ id: fromId, path: [fromId] }];

    while (queue.length > 0) {
      const current = queue.shift()!;
      
      if (visited.has(current.id)) {
        continue;
      }
      visited.add(current.id);

      if (current.id === toId) {
        return current.path;
      }

      const topic = await this.findById(current.id);
      if (!topic) continue;

      const neighbors: string[] = [];
      
      // Add parent
      if (topic.parentTopicId) {
        neighbors.push(topic.parentTopicId);
      }
      
      // Add children
      const children = await this.findByParentId(current.id);
      neighbors.push(...children.map(child => child.id));

      for (const neighborId of neighbors) {
        if (!visited.has(neighborId)) {
          queue.push({
            id: neighborId,
            path: [...current.path, neighborId]
          });
        }
      }
    }

    return []; // No path found
  }
}
