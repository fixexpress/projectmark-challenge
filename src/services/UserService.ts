import { User } from '../models/User';
import { InMemoryUserRepository } from '../repositories/UserRepository';
import { ConcreteEntityFactory } from '../patterns/Factory';
import { IUserData, UserRole } from '../types/interfaces';

export class UserService {
  private userRepository: InMemoryUserRepository;
  private entityFactory: ConcreteEntityFactory;

  constructor() {
    this.userRepository = new InMemoryUserRepository();
    this.entityFactory = new ConcreteEntityFactory();
  }

  async createUser(data: IUserData): Promise<User> {
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const hashedPassword = this.hashPassword(data.password);
    const userData = { ...data, password: hashedPassword };
    const user = this.entityFactory.createUser(userData);
    return this.userRepository.create(user);
  }

  async getUserById(id: string): Promise<User | null> {
    return this.userRepository.findById(id);
  }

  async getAllUsers(): Promise<User[]> {
    return this.userRepository.findAll();
  }

  async updateUser(id: string, data: Partial<IUserData>): Promise<User | null> {
    const existingUser = await this.userRepository.findById(id);
    if (!existingUser) {
      return null;
    }

    if (data.email && data.email !== existingUser.email) {
      const emailExists = await this.userRepository.findByEmail(data.email);
      if (emailExists) {
        throw new Error('Email already in use');
      }
    }

    const updatedUserData: IUserData = {
      name: data.name || existingUser.name,
      email: data.email || existingUser.email,
      role: data.role || existingUser.role,
      password: data.password ? this.hashPassword(data.password) : existingUser.passwordHash
    };

    const updatedUser = this.entityFactory.createUser(updatedUserData);
    return this.userRepository.update(id, updatedUser);
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.userRepository.delete(id);
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.userRepository.findByEmail(email);
  }

  async authenticateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      return null;
    }

    const isPasswordValid = this.verifyPassword(password, user.passwordHash);
    return isPasswordValid ? user : null;
  }

  private hashPassword(password: string): string {
    // Simplified for demo - in production use bcrypt
    return 'hashed_' + password;
  }

  private verifyPassword(password: string, hash: string): boolean {
    const hashedInput = this.hashPassword(password);
    return hashedInput === hash;
  }

  async promoteUser(id: string, newRole: UserRole): Promise<User | null> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      return null;
    }

    user.updateRole(newRole);
    return this.userRepository.update(id, user);
  }
}
