import { Resource } from '../models/Resource';
import { IResourceRepository } from './interfaces';

export class InMemoryResourceRepository implements IResourceRepository {
  private resources: Map<string, Resource> = new Map();

  async findById(id: string): Promise<Resource | null> {
    return this.resources.get(id) || null;
  }

  async findAll(): Promise<Resource[]> {
    return Array.from(this.resources.values());
  }

  async create(resource: Resource): Promise<Resource> {
    this.resources.set(resource.id, resource);
    return resource;
  }

  async update(id: string, updatedResource: Resource): Promise<Resource | null> {
    const existing = this.resources.get(id);
    if (!existing) {
      return null;
    }

    existing.update(
      updatedResource.url,
      updatedResource.description,
      updatedResource.type
    );

    this.resources.set(id, existing);
    return existing;
  }

  async delete(id: string): Promise<boolean> {
    return this.resources.delete(id);
  }

  async findByTopicId(topicId: string): Promise<Resource[]> {
    const allResources = await this.findAll();
    return allResources.filter(resource => resource.topicId === topicId);
  }
}
