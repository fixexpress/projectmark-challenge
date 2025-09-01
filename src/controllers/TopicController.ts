import { Response } from 'express';
import { TopicService } from '../services/TopicService';
import { AuthenticatedRequest } from '../middleware/auth';
import { validateSchema, topicSchema, ValidationError } from '../utils/validation';

export class TopicController {
  private topicService: TopicService;

  constructor() {
    this.topicService = new TopicService();
  }

  createTopic = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      validateSchema(req.body, topicSchema);
      const topic = await this.topicService.createTopic(req.body);
      res.status(201).json(topic.toJSON());
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({ error: error.message, field: error.field });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  };

  getTopicById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params || {};
      if (!id) {
        res.status(400).json({ error: 'Topic ID is required' });
        return;
      }

      const topic = await this.topicService.getTopicById(id);
      if (!topic) {
        res.status(404).json({ error: 'Topic not found' });
        return;
      }

      res.status(200).json(topic.toJSON());
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getAllTopics = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const topics = await this.topicService.getAllTopics();
      res.status(200).json(topics.map(topic => topic.toJSON()));
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  updateTopic = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params || {};
      if (!id) {
        res.status(400).json({ error: 'Topic ID is required' });
        return;
      }

      validateSchema(req.body, topicSchema);
      const updatedTopic = await this.topicService.updateTopic(id, req.body);
      
      if (!updatedTopic) {
        res.status(404).json({ error: 'Topic not found' });
        return;
      }

      res.status(200).json(updatedTopic.toJSON());
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({ error: error.message, field: error.field });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  };

  deleteTopic = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params || {};
      if (!id) {
        res.status(400).json({ error: 'Topic ID is required' });
        return;
      }

      const deleted = await this.topicService.deleteTopic(id);
      if (!deleted) {
        res.status(404).json({ error: 'Topic not found' });
        return;
      }

      res.status(204).json({});
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getTopicVersions = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params || {};
      if (!id) {
        res.status(400).json({ error: 'Topic ID is required' });
        return;
      }

      const versions = await this.topicService.getTopicVersions(id);
      res.status(200).json(versions.map(version => version.toJSON()));
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getTopicVersion = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id, version } = req.params || {};
      if (!id || !version) {
        res.status(400).json({ error: 'Topic ID and version are required' });
        return;
      }

      const versionNumber = parseInt(version, 10);
      if (isNaN(versionNumber)) {
        res.status(400).json({ error: 'Version must be a number' });
        return;
      }

      const topicVersion = await this.topicService.getTopicVersion(id, versionNumber);
      if (!topicVersion) {
        res.status(404).json({ error: 'Topic version not found' });
        return;
      }

      res.status(200).json(topicVersion.toJSON());
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getTopicHierarchy = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params || {};
      if (!id) {
        res.status(400).json({ error: 'Topic ID is required' });
        return;
      }

      const hierarchy = await this.topicService.getTopicHierarchy(id);
      res.status(200).json({
        id: hierarchy.id,
        name: hierarchy.name,
        content: hierarchy.content,
        hierarchy: hierarchy.display(),
        size: hierarchy.getSize()
      });
    } catch (error) {
      if (error instanceof Error && error.message === 'Topic not found') {
        res.status(404).json({ error: 'Topic not found' });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  };

  findShortestPath = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { fromId, toId } = req.query || {};
      if (!fromId || !toId) {
        res.status(400).json({ error: 'fromId and toId are required' });
        return;
      }

      const path = await this.topicService.findShortestPath(
        fromId as string,
        toId as string
      );

      res.status(200).json({
        from: fromId,
        to: toId,
        path: path,
        distance: path.length - 1
      });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getRootTopics = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const rootTopics = await this.topicService.getRootTopics();
      res.status(200).json(rootTopics.map(topic => topic.toJSON()));
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}
