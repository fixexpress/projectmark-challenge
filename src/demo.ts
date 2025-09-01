import { App } from './app';
import { UserService } from './services/UserService';
import { TopicService } from './services/TopicService';
import { ResourceService } from './services/ResourceService';
import { UserRole, ResourceType } from './types/interfaces';

/**
 * Demonstration script showing the Dynamic Knowledge Base System capabilities
 */
class SystemDemo {
  private userService: UserService;
  private topicService: TopicService;
  private resourceService: ResourceService;

  constructor() {
    this.userService = new UserService();
    this.topicService = new TopicService();
    this.resourceService = new ResourceService();
  }

  async runDemo(): Promise<void> {
    console.log('🚀 Dynamic Knowledge Base System Demo\n');

    await this.demoUserManagement();
    await this.demoTopicVersioning();
    await this.demoHierarchicalTopics();
    await this.demoResourceManagement();
    await this.demoShortestPath();

    console.log('✅ Demo completed successfully!');
  }

  private async demoUserManagement(): Promise<void> {
    console.log('👤 User Management Demo');
    console.log('='.repeat(50));

    // Create users with different roles
    const admin = await this.userService.createUser({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'adminpass123',
      role: UserRole.ADMIN
    });

    const editor = await this.userService.createUser({
      name: 'Editor User', 
      email: 'editor@example.com',
      password: 'editorpass123',
      role: UserRole.EDITOR
    });

    const viewer = await this.userService.createUser({
      name: 'Viewer User',
      email: 'viewer@example.com', 
      password: 'viewerpass123',
      role: UserRole.VIEWER
    });

    console.log(`✓ Created Admin: ${admin.name} (${admin.role})`);
    console.log(`✓ Created Editor: ${editor.name} (${editor.role})`);
    console.log(`✓ Created Viewer: ${viewer.name} (${viewer.role})`);

    // Demonstrate authentication
    const authenticated = await this.userService.authenticateUser('admin@example.com', 'adminpass123');
    console.log(`✓ Authentication successful: ${authenticated?.name}\n`);
  }

  private async demoTopicVersioning(): Promise<void> {
    console.log('📝 Topic Versioning Demo');
    console.log('='.repeat(50));

    // Create initial topic
    const topic = await this.topicService.createTopic({
      name: 'Introduction to AI',
      content: 'Artificial Intelligence is a branch of computer science.'
    });

    console.log(`✓ Created topic: "${topic.name}" (Version ${topic.version})`);

    // Update topic (creates version 2)
    const updatedTopic = await this.topicService.updateTopic(topic.id, {
      name: 'Introduction to AI',
      content: 'Artificial Intelligence is a branch of computer science that aims to create intelligent machines capable of performing tasks that typically require human intelligence.'
    });

    console.log(`✓ Updated topic: Version ${updatedTopic?.version}`);

    // Update again (creates version 3)
    const finalTopic = await this.topicService.updateTopic(topic.id, {
      name: 'Introduction to Artificial Intelligence',
      content: 'Artificial Intelligence (AI) is a rapidly evolving field of computer science that focuses on creating intelligent machines capable of performing complex tasks, learning from experience, and adapting to new situations.'
    });

    console.log(`✓ Updated topic again: Version ${finalTopic?.version}`);

    // Show all versions
    const versions = await this.topicService.getTopicVersions(topic.id);
    console.log(`✓ Total versions: ${versions.length}`);

    // Retrieve specific version
    const version1 = await this.topicService.getTopicVersion(topic.id, 1);
    console.log(`✓ Version 1 content length: ${version1?.content.length} characters\n`);
  }

  private async demoHierarchicalTopics(): Promise<void> {
    console.log('🌳 Hierarchical Topics Demo');
    console.log('='.repeat(50));

    // Create root topic
    const programming = await this.topicService.createTopic({
      name: 'Programming',
      content: 'Programming is the process of creating computer software.'
    });

    // Create child topics
    const javascript = await this.topicService.createTopic({
      name: 'JavaScript',
      content: 'JavaScript is a high-level programming language.',
      parentTopicId: programming.id
    });

    const python = await this.topicService.createTopic({
      name: 'Python',
      content: 'Python is a versatile programming language.',
      parentTopicId: programming.id
    });

    // Create grandchild topics
    const react = await this.topicService.createTopic({
      name: 'React',
      content: 'React is a JavaScript library for building user interfaces.',
      parentTopicId: javascript.id
    });

    const django = await this.topicService.createTopic({
      name: 'Django',
      content: 'Django is a high-level Python web framework.',
      parentTopicId: python.id
    });

    console.log(`✓ Created topic hierarchy:`);
    console.log(`  📁 ${programming.name}`);
    console.log(`    📁 ${javascript.name}`);
    console.log(`      📄 ${react.name}`);
    console.log(`    📁 ${python.name}`);
    console.log(`      📄 ${django.name}`);

    // Get hierarchy tree
    const hierarchy = await this.topicService.getTopicHierarchy(programming.id);
    console.log(`✓ Hierarchy size: ${hierarchy.getSize()} topics`);
    console.log(`✓ Hierarchy structure:\n${hierarchy.display()}\n`);
  }

  private async demoResourceManagement(): Promise<void> {
    console.log('📚 Resource Management Demo');
    console.log('='.repeat(50));

    // Get a topic to attach resources to
    const topics = await this.topicService.getAllTopics();
    const targetTopic = topics.find(t => t.name === 'JavaScript');

    if (targetTopic) {
      // Create various resources
      const video = await this.resourceService.createResource({
        topicId: targetTopic.id,
        url: 'https://youtube.com/watch?v=javascript-basics',
        description: 'JavaScript Fundamentals - Complete Tutorial',
        type: ResourceType.VIDEO
      });

      const article = await this.resourceService.createResource({
        topicId: targetTopic.id,
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
        description: 'MDN JavaScript Documentation',
        type: ResourceType.ARTICLE
      });

      const pdf = await this.resourceService.createResource({
        topicId: targetTopic.id,
        url: 'https://example.com/javascript-guide.pdf',
        description: 'The Complete JavaScript Guide (PDF)',
        type: ResourceType.PDF
      });

      console.log(`✓ Added resources to "${targetTopic.name}":`);
      console.log(`  🎥 ${video.description}`);
      console.log(`  📖 ${article.description}`);
      console.log(`  📄 ${pdf.description}`);

      // Get all resources for the topic
      const topicResources = await this.resourceService.getResourcesByTopicId(targetTopic.id);
      console.log(`✓ Total resources for topic: ${topicResources.length}\n`);
    }
  }

  private async demoShortestPath(): Promise<void> {
    console.log('🔍 Shortest Path Algorithm Demo');
    console.log('='.repeat(50));

    const topics = await this.topicService.getAllTopics();
    const programming = topics.find(t => t.name === 'Programming');
    const react = topics.find(t => t.name === 'React');

    if (programming && react) {
      const path = await this.topicService.findShortestPath(programming.id, react.id);
      
      console.log(`✓ Finding path from "${programming.name}" to "${react.name}"`);
      console.log(`✓ Path found with ${path.length - 1} steps:`);
      
      for (let i = 0; i < path.length; i++) {
        const topic = await this.topicService.getTopicById(path[i]);
        const arrow = i < path.length - 1 ? ' → ' : '';
        console.log(`  ${i + 1}. ${topic?.name}${arrow}`);
      }
      
      console.log(`✓ Distance: ${path.length - 1} steps\n`);
    }
  }
}

// Run the demo if this file is executed directly
if (require.main === module) {
  const demo = new SystemDemo();
  demo.runDemo().catch(console.error);
}
