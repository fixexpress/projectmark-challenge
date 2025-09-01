import { UserController } from '../controllers/UserController';
import { AuthMiddleware } from '../middleware/auth';
import { UserService } from '../services/UserService';

export class UserRoutes {
  private userController: UserController;
  private authMiddleware: AuthMiddleware;

  constructor() {
    this.userController = new UserController();
    this.authMiddleware = new AuthMiddleware(new UserService());
  }

  setupRoutes(app: any): void {
    // Public routes
    app.post('/api/auth/register', this.userController.register);
    app.post('/api/auth/login', this.userController.login);

    // Authenticated routes
    app.get('/api/auth/me',
      this.authMiddleware.authenticate,
      this.userController.getCurrentUser
    );

    app.get('/api/users/:id',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('read'),
      this.userController.getUserById
    );

    app.put('/api/users/:id',
      this.authMiddleware.authenticate,
      this.userController.updateUser
    );

    // Admin only routes
    app.get('/api/users',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('manageUsers'),
      this.userController.getAllUsers
    );

    app.delete('/api/users/:id',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('manageUsers'),
      this.userController.deleteUser
    );

    app.put('/api/users/:id/role',
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('manageUsers'),
      this.userController.promoteUser
    );
  }
}
