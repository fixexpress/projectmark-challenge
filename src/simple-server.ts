import { TopicService } from './services/TopicService';
import { ResourceService } from './services/ResourceService';
import { UserService } from './services/UserService';
import { AuthMiddleware } from './middleware/auth';
import { UserRole, ResourceType } from './types/interfaces';

/**
 * Simple Express-like server implementation for demonstration
 * In a real application, this would be replaced with actual Express.js
 */
export class SimpleServer {
  private topicService: TopicService;
  private resourceService: ResourceService;
  private userService: UserService;
  private authMiddleware: AuthMiddleware;

  constructor() {
    this.topicService = new TopicService();
    this.resourceService = new ResourceService();
    this.userService = new UserService();
    this.authMiddleware = new AuthMiddleware(this.userService);
  }

  async handleRequest(method: string, path: string, body?: any, headers?: any): Promise<any> {
    try {
      console.log(`${method} ${path}`);

      // Parse request
      const req = {
        method,
        path,
        body,
        headers,
        params: this.extractParams(path),
        query: this.extractQuery(path)
      };

      // Create response object
      const res = {
        statusCode: 200,
        data: null,
        status: (code: number) => {
          res.statusCode = code;
          return res;
        },
        json: (data: any) => {
          res.data = data;
          return res;
        }
      };

      // Route handling
      if (method === 'POST' && path === '/api/auth/register') {
        return this.handleRegister(req, res);
      }

      if (method === 'POST' && path === '/api/auth/login') {
        return this.handleLogin(req, res);
      }

      if (method === 'GET' && path.startsWith('/api/topics/')) {
        if (path.includes('/hierarchy')) {
          return this.handleGetTopicHierarchy(req, res);
        }
        if (path.includes('/versions')) {
          return this.handleGetTopicVersions(req, res);
        }
        return this.handleGetTopic(req, res);
      }

      if (method === 'GET' && path === '/api/topics') {
        return this.handleGetAllTopics(req, res);
      }

      if (method === 'POST' && path === '/api/topics') {
        return this.handleCreateTopic(req, res);
      }

      if (method === 'PUT' && path.startsWith('/api/topics/')) {
        return this.handleUpdateTopic(req, res);
      }

      if (method === 'GET' && path === '/health') {
        return res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
      }

      // Default 404
      return res.status(404).json({ error: 'Route not found' });

    } catch (error) {
      console.error('Server error:', error);
      return { statusCode: 500, data: { error: 'Internal server error' } };
    }
  }

  private extractParams(path: string): any {
    const parts = path.split('/');
    const params: any = {};
    
    // Simple parameter extraction (in real app, use proper routing)
    if (parts.includes('topics') && parts.length > 3) {
      params.id = parts[3];
    }
    
    return params;
  }

  private extractQuery(path: string): any {
    const [, queryString] = path.split('?');
    const query: any = {};
    
    if (queryString) {
      queryString.split('&').forEach(param => {
        const [key, value] = param.split('=');
        query[key] = decodeURIComponent(value);
      });
    }
    
    return query;
  }

  private async handleRegister(req: any, res: any): Promise<any> {
    try {
      const user = await this.userService.createUser(req.body);
      const token = this.authMiddleware.generateToken(user.id);
      
      return res.status(201).json({
        user: user.toJSON(),
        token
      });
    } catch (error) {
      return res.status(400).json({ error: (error as Error).message });
    }
  }

  private async handleLogin(req: any, res: any): Promise<any> {
    try {
      const { email, password } = req.body;
      const user = await this.userService.authenticateUser(email, password);
      
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      const token = this.authMiddleware.generateToken(user.id);
      return res.status(200).json({
        user: user.toJSON(),
        token
      });
    } catch (error) {
      return res.status(500).json({ error: 'Login failed' });
    }
  }

  private async handleGetAllTopics(req: any, res: any): Promise<any> {
    const topics = await this.topicService.getAllTopics();
    return res.status(200).json(topics.map(topic => topic.toJSON()));
  }

  private async handleGetTopic(req: any, res: any): Promise<any> {
    const topic = await this.topicService.getTopicById(req.params.id);
    
    if (!topic) {
      return res.status(404).json({ error: 'Topic not found' });
    }
    
    return res.status(200).json(topic.toJSON());
  }

  private async handleCreateTopic(req: any, res: any): Promise<any> {
    try {
      const topic = await this.topicService.createTopic(req.body);
      return res.status(201).json(topic.toJSON());
    } catch (error) {
      return res.status(400).json({ error: (error as Error).message });
    }
  }

  private async handleUpdateTopic(req: any, res: any): Promise<any> {
    try {
      const updatedTopic = await this.topicService.updateTopic(req.params.id, req.body);
      
      if (!updatedTopic) {
        return res.status(404).json({ error: 'Topic not found' });
      }
      
      return res.status(200).json(updatedTopic.toJSON());
    } catch (error) {
      return res.status(400).json({ error: (error as Error).message });
    }
  }

  private async handleGetTopicHierarchy(req: any, res: any): Promise<any> {
    try {
      const hierarchy = await this.topicService.getTopicHierarchy(req.params.id);
      
      return res.status(200).json({
        id: hierarchy.id,
        name: hierarchy.name,
        content: hierarchy.content,
        hierarchy: hierarchy.display(),
        size: hierarchy.getSize()
      });
    } catch (error) {
      return res.status(404).json({ error: 'Topic not found' });
    }
  }

  private async handleGetTopicVersions(req: any, res: any): Promise<any> {
    const versions = await this.topicService.getTopicVersions(req.params.id);
    return res.status(200).json(versions.map(version => version.toJSON()));
  }
}

// Example usage
export async function demonstrateServer(): Promise<void> {
  const server = new SimpleServer();
  
  console.log('🚀 Simple Server Demo');
  console.log('='.repeat(50));
  
  // Register a user
  console.log('1. Registering user...');
  const registerResponse = await server.handleRequest('POST', '/api/auth/register', {
    name: 'Demo User',
    email: 'demo@example.com', 
    password: 'password123',
    role: UserRole.EDITOR
  });
  console.log(`Status: ${registerResponse.statusCode}`);
  console.log(`Response: ${JSON.stringify(registerResponse.data, null, 2)}\n`);
  
  // Login
  console.log('2. Logging in...');
  const loginResponse = await server.handleRequest('POST', '/api/auth/login', {
    email: 'demo@example.com',
    password: 'password123'
  });
  console.log(`Status: ${loginResponse.statusCode}`);
  console.log(`Token: ${loginResponse.data.token}\n`);
  
  // Create topic
  console.log('3. Creating topic...');
  const topicResponse = await server.handleRequest('POST', '/api/topics', {
    name: 'Machine Learning',
    content: 'Machine Learning is a subset of artificial intelligence.'
  });
  console.log(`Status: ${topicResponse.statusCode}`);
  console.log(`Topic ID: ${topicResponse.data.id}\n`);
  
  // Get all topics
  console.log('4. Getting all topics...');
  const allTopicsResponse = await server.handleRequest('GET', '/api/topics');
  console.log(`Status: ${allTopicsResponse.statusCode}`);
  console.log(`Topics count: ${allTopicsResponse.data.length}\n`);
  
  // Health check
  console.log('5. Health check...');
  const healthResponse = await server.handleRequest('GET', '/health');
  console.log(`Status: ${healthResponse.statusCode}`);
  console.log(`Health: ${healthResponse.data.status}\n`);
}
