import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/UserService';
import { PermissionContext } from '../patterns/Strategy';
import { UserRole } from '../types/interfaces';
import { encodeBase64, decodeBase64 } from '../utils/encoding';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: UserRole;
  };
}

export class AuthMiddleware {
  private userService: UserService;

  constructor(userService: UserService) {
    this.userService = userService;
  }

  authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const token = authHeader.substring(7);
      const decoded = this.decodeToken(token);
      
      if (!decoded) {
        res.status(401).json({ error: 'Invalid token' });
        return;
      }

      const user = await this.userService.getUserById(decoded.userId);
      if (!user) {
        res.status(401).json({ error: 'User not found' });
        return;
      }

      req.user = {
        id: user.id,
        role: user.role
      };

      next();
    } catch (error) {
      res.status(401).json({ error: 'Authentication failed' });
    }
  };

  authorize = (requiredPermission: 'read' | 'write' | 'delete' | 'manageUsers') => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const permissionContext = new PermissionContext({
        userId: req.user.id,
        userRole: req.user.role
      });

      let hasPermission = false;
      switch (requiredPermission) {
        case 'read':
          hasPermission = permissionContext.canRead();
          break;
        case 'write':
          hasPermission = permissionContext.canWrite();
          break;
        case 'delete':
          hasPermission = permissionContext.canDelete();
          break;
        case 'manageUsers':
          hasPermission = permissionContext.canManageUsers();
          break;
      }

      if (!hasPermission) {
        res.status(403).json({ error: 'Insufficient permissions' });
        return;
      }

      next();
    };
  };

  private decodeToken(token: string): { userId: string } | null {
    try {
      const decoded = JSON.parse(decodeBase64(token));
      return decoded;
    } catch {
      return null;
    }
  }

  generateToken(userId: string): string {
    const payload = { userId, timestamp: Date.now() };
    return encodeBase64(JSON.stringify(payload));
  }
}
