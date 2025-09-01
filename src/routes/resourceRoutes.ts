import { ResourceController } from '../controllers/ResourceController';
import { AuthMiddleware } from '../middleware/auth';
import { UserService } from '../services/UserService';

export class ResourceRoutes {
  private resourceController: ResourceController;
  private authMiddleware: AuthMiddleware;

  constructor() {
    this.resourceController = new ResourceController();
    this.authMiddleware = new AuthMiddleware(new UserService());
  }

  setupRoutes(app: any): void {
    // Read routes
    app.get('/api/resources',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('read'),
      this.resourceController.getAllResources
    );

    app.get('/api/resources/:id',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('read'),
      this.resourceController.getResourceById
    );

    app.get('/api/topics/:topicId/resources',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('read'),
      this.resourceController.getResourcesByTopicId
    );

    // Write routes
    app.post('/api/resources',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('write'),
      this.resourceController.createResource
    );

    app.put('/api/resources/:id',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('write'),
      this.resourceController.updateResource
    );

    // Admin routes
    app.delete('/api/resources/:id',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('delete'),
      this.resourceController.deleteResource
    );
  }
}
