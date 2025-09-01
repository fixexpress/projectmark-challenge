import { BaseEntity } from './BaseEntity';
import { UserRole } from '../types/interfaces';
import { generateId } from '../utils/id-generator';

export class User extends BaseEntity {
  public name: string;
  public email: string;
  public role: UserRole;
  public passwordHash: string;

  constructor(
    name: string,
    email: string,
    role: UserRole,
    passwordHash: string,
    id?: string
  ) {
    super(id || generateId());
    this.name = name;
    this.email = email;
    this.role = role;
    this.passwordHash = passwordHash;
  }

  public updateProfile(name: string, email: string): void {
    this.name = name;
    this.email = email;
    this.updateTimestamp();
  }

  public updateRole(role: UserRole): void {
    this.role = role;
    this.updateTimestamp();
  }

  public hasPermission(requiredRole: UserRole): boolean {
    const roleHierarchy = {
      [UserRole.VIEWER]: 0,
      [UserRole.EDITOR]: 1,
      [UserRole.ADMIN]: 2
    };

    return roleHierarchy[this.role] >= roleHierarchy[requiredRole];
  }

  public clone(): User {
    return new User(
      this.name,
      this.email,
      this.role,
      this.passwordHash,
      this.id
    );
  }

  public toJSON(): Record<string, unknown> {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      role: this.role,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}
