import { TopicController } from '../controllers/TopicController';
import { AuthMiddleware } from '../middleware/auth';
import { UserService } from '../services/UserService';

export class TopicRoutes {
  private topicController: TopicController;
  private authMiddleware: AuthMiddleware;

  constructor() {
    this.topicController = new TopicController();
    this.authMiddleware = new AuthMiddleware(new UserService());
  }

  setupRoutes(app: any): void {
    // Public routes
    app.get('/api/topics', 
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('read'),
      this.topicController.getAllTopics
    );

    app.get('/api/topics/roots',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('read'),
      this.topicController.getRootTopics
    );

    app.get('/api/topics/path',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('read'),
      this.topicController.findShortestPath
    );

    app.get('/api/topics/:id',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('read'),
      this.topicController.getTopicById
    );

    app.get('/api/topics/:id/hierarchy',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('read'),
      this.topicController.getTopicHierarchy
    );

    app.get('/api/topics/:id/versions',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('read'),
      this.topicController.getTopicVersions
    );

    app.get('/api/topics/:id/versions/:version',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('read'),
      this.topicController.getTopicVersion
    );

    // Protected routes - require write permission
    app.post('/api/topics',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('write'),
      this.topicController.createTopic
    );

    app.put('/api/topics/:id',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('write'),
      this.topicController.updateTopic
    );

    // Admin only routes
    app.delete('/api/topics/:id',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('delete'),
      this.topicController.deleteTopic
    );
  }
}
