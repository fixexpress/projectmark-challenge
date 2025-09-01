import { Response } from 'express';
import { UserService } from '../services/UserService';
import { AuthMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { validateSchema, userSchema, ValidationError } from '../utils/validation';
import { UserRole } from '../types/interfaces';

export class UserController {
  private userService: UserService;
  private authMiddleware: AuthMiddleware;

  constructor() {
    this.userService = new UserService();
    this.authMiddleware = new AuthMiddleware(this.userService);
  }

  register = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      validateSchema(req.body, userSchema);
      const user = await this.userService.createUser(req.body);
      const token = this.authMiddleware.generateToken(user.id);
      
      res.status(201).json({
        user: user.toJSON(),
        token
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({ error: error.message, field: error.field });
      } else if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  };

  login = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body || {};
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      const user = await this.userService.authenticateUser(email, password);
      if (!user) {
        res.status(401).json({ error: 'Invalid credentials' });
        return;
      }

      const token = this.authMiddleware.generateToken(user.id);
      res.status(200).json({
        user: user.toJSON(),
        token
      });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getUserById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params || {};
      if (!id) {
        res.status(400).json({ error: 'User ID is required' });
        return;
      }

      const user = await this.userService.getUserById(id);
      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.status(200).json(user.toJSON());
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getAllUsers = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const users = await this.userService.getAllUsers();
      res.status(200).json(users.map(user => user.toJSON()));
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  updateUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params || {};
      if (!id) {
        res.status(400).json({ error: 'User ID is required' });
        return;
      }

      // Users can only update themselves unless they're admin
      if (req.user?.id !== id && req.user?.role !== UserRole.ADMIN) {
        res.status(403).json({ error: 'Insufficient permissions' });
        return;
      }

      const updatedUser = await this.userService.updateUser(id, req.body);
      if (!updatedUser) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.status(200).json(updatedUser.toJSON());
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  };

  deleteUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params || {};
      if (!id) {
        res.status(400).json({ error: 'User ID is required' });
        return;
      }

      const deleted = await this.userService.deleteUser(id);
      if (!deleted) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.status(204).json({});
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  promoteUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params || {};
      const { role } = req.body || {};
      
      if (!id || !role) {
        res.status(400).json({ error: 'User ID and role are required' });
        return;
      }

      if (!Object.values(UserRole).includes(role)) {
        res.status(400).json({ error: 'Invalid role' });
        return;
      }

      const updatedUser = await this.userService.promoteUser(id, role);
      if (!updatedUser) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.status(200).json(updatedUser.toJSON());
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getCurrentUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const user = await this.userService.getUserById(req.user.id);
      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.status(200).json(user.toJSON());
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}
