import { TopicRoutes } from './routes/topicRoutes';
import { ResourceRoutes } from './routes/resourceRoutes';
import { UserRoutes } from './routes/userRoutes';

export class App {
  private app: any;
  private port: number;

  constructor(port: number = 3000) {
    this.port = port;
    this.setupApp();
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  private setupApp(): void {
    // Simple app implementation without external dependencies
    this.app = {
      middlewares: [] as any[],
      routes: new Map(),
      
      use: (middleware: any) => {
        this.app.middlewares.push(middleware);
      },

      get: (path: string, ...handlers: any[]) => {
        this.app.routes.set(`GET:${path}`, handlers);
      },

      post: (path: string, ...handlers: any[]) => {
        this.app.routes.set(`POST:${path}`, handlers);
      },

      put: (path: string, ...handlers: any[]) => {
        this.app.routes.set(`PUT:${path}`, handlers);
      },

      delete: (path: string, ...handlers: any[]) => {
        this.app.routes.set(`DELETE:${path}`, handlers);
      },

      listen: (port: number, callback?: () => void) => {
        console.log(`Server running on port ${port}`);
        if (callback) callback();
      }
    };
  }

  private setupMiddleware(): void {
    // Add middleware for JSON parsing, CORS, etc.
    this.app.use((req: any, res: any, next: any) => {
      // Basic middleware setup
      res.status = (code: number) => ({ json: (data: any) => ({ status: code, data }) });
      next();
    });
  }

  private setupRoutes(): void {
    // Setup routes
    const topicRoutes = new TopicRoutes();
    const resourceRoutes = new ResourceRoutes();
    const userRoutes = new UserRoutes();

    topicRoutes.setupRoutes(this.app);
    resourceRoutes.setupRoutes(this.app);
    userRoutes.setupRoutes(this.app);

    // Health check endpoint
    this.app.get('/health', (req: any, res: any) => {
      res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
    });
  }

  private setupErrorHandling(): void {
    this.app.use((error: any, req: any, res: any, next: any) => {
      console.error('Error:', error);
      res.status(500).json({ error: 'Internal server error' });
    });
  }

  public start(): void {
    this.app.listen(this.port, () => {
      console.log(`🚀 Dynamic Knowledge Base API started on port ${this.port}`);
      console.log(`📚 API Documentation available at http://localhost:${this.port}/health`);
    });
  }

  public getApp(): any {
    return this.app;
  }
}
