import { IEntity } from '../types/interfaces';

export abstract class BaseEntity implements IEntity {
  public readonly id: string;
  public readonly createdAt: Date;
  public updatedAt: Date;

  constructor(id: string) {
    this.id = id;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  protected updateTimestamp(): void {
    this.updatedAt = new Date();
  }

  abstract clone(): BaseEntity;
}
