import { Resource } from '../models/Resource';
import { InMemoryResourceRepository } from '../repositories/ResourceRepository';
import { ConcreteEntityFactory } from '../patterns/Factory';
import { IResourceData } from '../types/interfaces';

export class ResourceService {
  private resourceRepository: InMemoryResourceRepository;
  private entityFactory: ConcreteEntityFactory;

  constructor() {
    this.resourceRepository = new InMemoryResourceRepository();
    this.entityFactory = new ConcreteEntityFactory();
  }

  async createResource(data: IResourceData): Promise<Resource> {
    const resource = this.entityFactory.createResource(data);
    return this.resourceRepository.create(resource);
  }

  async getResourceById(id: string): Promise<Resource | null> {
    return this.resourceRepository.findById(id);
  }

  async getAllResources(): Promise<Resource[]> {
    return this.resourceRepository.findAll();
  }

  async updateResource(id: string, data: IResourceData): Promise<Resource | null> {
    const updatedResource = this.entityFactory.createResource(data);
    return this.resourceRepository.update(id, updatedResource);
  }

  async deleteResource(id: string): Promise<boolean> {
    return this.resourceRepository.delete(id);
  }

  async getResourcesByTopicId(topicId: string): Promise<Resource[]> {
    return this.resourceRepository.findByTopicId(topicId);
  }
}
