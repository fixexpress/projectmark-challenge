import { Topic } from '../models/Topic';

export interface ITopicComponent {
  id: string;
  name: string;
  content: string;
  getSize(): number;
  display(indent?: number): string;
  add?(component: ITopicComponent): void;
  remove?(component: ITopicComponent): void;
  getChild?(index: number): ITopicComponent | null;
}

export class TopicLeaf implements ITopicComponent {
  public id: string;
  public name: string;
  public content: string;

  constructor(topic: Topic) {
    this.id = topic.id;
    this.name = topic.name;
    this.content = topic.content;
  }

  getSize(): number {
    return 1;
  }

  display(indent: number = 0): string {
    const spaces = ' '.repeat(indent * 2);
    return `${spaces}- ${this.name}`;
  }
}

export class TopicComposite implements ITopicComponent {
  public id: string;
  public name: string;
  public content: string;
  private children: ITopicComponent[] = [];

  constructor(topic: Topic) {
    this.id = topic.id;
    this.name = topic.name;
    this.content = topic.content;
  }

  add(component: ITopicComponent): void {
    this.children.push(component);
  }

  remove(component: ITopicComponent): void {
    const index = this.children.findIndex(child => child.id === component.id);
    if (index !== -1) {
      this.children.splice(index, 1);
    }
  }

  getChild(index: number): ITopicComponent | null {
    return this.children[index] || null;
  }

  getSize(): number {
    return 1 + this.children.reduce((sum, child) => sum + child.getSize(), 0);
  }

  display(indent: number = 0): string {
    const spaces = ' '.repeat(indent * 2);
    let result = `${spaces}+ ${this.name}\n`;
    
    for (const child of this.children) {
      result += child.display(indent + 1) + '\n';
    }
    
    return result.trimEnd();
  }

  getChildren(): ITopicComponent[] {
    return [...this.children];
  }
}
