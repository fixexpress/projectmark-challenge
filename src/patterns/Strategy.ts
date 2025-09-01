import { UserRole, IPermissionContext } from '../types/interfaces';

export interface IPermissionStrategy {
  canRead(): boolean;
  canWrite(): boolean;
  canDelete(): boolean;
  canManageUsers(): boolean;
}

export class ViewerPermissionStrategy implements IPermissionStrategy {
  canRead(): boolean {
    return true;
  }

  canWrite(): boolean {
    return false;
  }

  canDelete(): boolean {
    return false;
  }

  canManageUsers(): boolean {
    return false;
  }
}

export class EditorPermissionStrategy implements IPermissionStrategy {
  canRead(): boolean {
    return true;
  }

  canWrite(): boolean {
    return true;
  }

  canDelete(): boolean {
    return false;
  }

  canManageUsers(): boolean {
    return false;
  }
}

export class AdminPermissionStrategy implements IPermissionStrategy {
  canRead(): boolean {
    return true;
  }

  canWrite(): boolean {
    return true;
  }

  canDelete(): boolean {
    return true;
  }

  canManageUsers(): boolean {
    return true;
  }
}

export class PermissionContext {
  private strategy: IPermissionStrategy;

  constructor(context: IPermissionContext) {
    this.strategy = this.createStrategy(context.userRole);
  }

  private createStrategy(role: UserRole): IPermissionStrategy {
    switch (role) {
      case UserRole.VIEWER:
        return new ViewerPermissionStrategy();
      case UserRole.EDITOR:
        return new EditorPermissionStrategy();
      case UserRole.ADMIN:
        return new AdminPermissionStrategy();
      default:
        return new ViewerPermissionStrategy();
    }
  }

  canRead(): boolean {
    return this.strategy.canRead();
  }

  canWrite(): boolean {
    return this.strategy.canWrite();
  }

  canDelete(): boolean {
    return this.strategy.canDelete();
  }

  canManageUsers(): boolean {
    return this.strategy.canManageUsers();
  }
}
