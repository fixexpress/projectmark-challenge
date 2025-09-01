import { Response } from 'express';
import { ResourceService } from '../services/ResourceService';
import { AuthenticatedRequest } from '../middleware/auth';
import { validateSchema, resourceSchema, ValidationError } from '../utils/validation';

export class ResourceController {
  private resourceService: ResourceService;

  constructor() {
    this.resourceService = new ResourceService();
  }

  createResource = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      validateSchema(req.body, resourceSchema);
      const resource = await this.resourceService.createResource(req.body);
      res.status(201).json(resource.toJSON());
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({ error: error.message, field: error.field });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  };

  getResourceById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params || {};
      if (!id) {
        res.status(400).json({ error: 'Resource ID is required' });
        return;
      }

      const resource = await this.resourceService.getResourceById(id);
      if (!resource) {
        res.status(404).json({ error: 'Resource not found' });
        return;
      }

      res.status(200).json(resource.toJSON());
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getAllResources = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const resources = await this.resourceService.getAllResources();
      res.status(200).json(resources.map(resource => resource.toJSON()));
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  updateResource = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params || {};
      if (!id) {
        res.status(400).json({ error: 'Resource ID is required' });
        return;
      }

      validateSchema(req.body, resourceSchema);
      const updatedResource = await this.resourceService.updateResource(id, req.body);
      
      if (!updatedResource) {
        res.status(404).json({ error: 'Resource not found' });
        return;
      }

      res.status(200).json(updatedResource.toJSON());
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({ error: error.message, field: error.field });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  };

  deleteResource = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params || {};
      if (!id) {
        res.status(400).json({ error: 'Resource ID is required' });
        return;
      }

      const deleted = await this.resourceService.deleteResource(id);
      if (!deleted) {
        res.status(404).json({ error: 'Resource not found' });
        return;
      }

      res.status(204).json({});
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getResourcesByTopicId = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { topicId } = req.params || {};
      if (!topicId) {
        res.status(400).json({ error: 'Topic ID is required' });
        return;
      }

      const resources = await this.resourceService.getResourcesByTopicId(topicId);
      res.status(200).json(resources.map(resource => resource.toJSON()));
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}
