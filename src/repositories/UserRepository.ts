import { User } from '../models/User';
import { IUserRepository } from './interfaces';

export class InMemoryUserRepository implements IUserRepository {
  private users: Map<string, User> = new Map();

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  async findAll(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async create(user: User): Promise<User> {
    this.users.set(user.id, user);
    return user;
  }

  async update(id: string, updatedUser: User): Promise<User | null> {
    const existing = this.users.get(id);
    if (!existing) {
      return null;
    }

    existing.updateProfile(updatedUser.name, updatedUser.email);
    if (updatedUser.role) {
      existing.updateRole(updatedUser.role);
    }

    this.users.set(id, existing);
    return existing;
  }

  async delete(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    const allUsers = await this.findAll();
    return allUsers.find(user => user.email === email) || null;
  }
}
