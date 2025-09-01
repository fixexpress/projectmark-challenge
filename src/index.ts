import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { TopicService } from './services/TopicService';
import { ResourceService } from './services/ResourceService';
import { UserService } from './services/UserService';
import { AuthMiddleware } from './middleware/auth';
import { TopicController } from './controllers/TopicController';
import { ResourceController } from './controllers/ResourceController';
import { UserController } from './controllers/UserController';

const app = express();
const port = 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Services
const userService = new UserService();
const topicService = new TopicService();
const resourceService = new ResourceService();

// Middleware
const authMiddleware = new AuthMiddleware(userService);

// Controllers
const topicController = new TopicController();
const resourceController = new ResourceController();
const userController = new UserController();

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Dynamic Knowledge Base API',
    version: '1.0.0',
    endpoints: {
      authentication: [
        'POST /api/auth/register',
        'POST /api/auth/login',
        'GET /api/auth/me'
      ],
      topics: [
        'GET /api/topics',
        'GET /api/topics/:id',
        'POST /api/topics',
        'PUT /api/topics/:id',
        'DELETE /api/topics/:id',
        'GET /api/topics/:id/versions',
        'GET /api/topics/:id/versions/:version',
        'GET /api/topics/:id/hierarchy',
        'GET /api/topics/path?fromId=:id&toId=:id',
        'GET /api/topics/roots'
      ],
      resources: [
        'GET /api/resources',
        'GET /api/resources/:id',
        'POST /api/resources',
        'PUT /api/resources/:id',
        'DELETE /api/resources/:id',
        'GET /api/topics/:topicId/resources'
      ],
      users: [
        'GET /api/users',
        'GET /api/users/:id',
        'PUT /api/users/:id',
        'DELETE /api/users/:id',
        'PUT /api/users/:id/role'
      ]
    }
  });
});

// Authentication routes
app.post('/api/auth/register', userController.register);
app.post('/api/auth/login', userController.login);
app.get('/api/auth/me', authMiddleware.authenticate, userController.getCurrentUser);

// Topic routes
app.get('/api/topics', authMiddleware.authenticate, authMiddleware.authorize('read'), topicController.getAllTopics);
app.get('/api/topics/roots', authMiddleware.authenticate, authMiddleware.authorize('read'), topicController.getRootTopics);
app.get('/api/topics/path', authMiddleware.authenticate, authMiddleware.authorize('read'), topicController.findShortestPath);
app.get('/api/topics/:id', authMiddleware.authenticate, authMiddleware.authorize('read'), topicController.getTopicById);
app.get('/api/topics/:id/hierarchy', authMiddleware.authenticate, authMiddleware.authorize('read'), topicController.getTopicHierarchy);
app.get('/api/topics/:id/versions', authMiddleware.authenticate, authMiddleware.authorize('read'), topicController.getTopicVersions);
app.get('/api/topics/:id/versions/:version', authMiddleware.authenticate, authMiddleware.authorize('read'), topicController.getTopicVersion);
app.post('/api/topics', authMiddleware.authenticate, authMiddleware.authorize('write'), topicController.createTopic);
app.put('/api/topics/:id', authMiddleware.authenticate, authMiddleware.authorize('write'), topicController.updateTopic);
app.delete('/api/topics/:id', authMiddleware.authenticate, authMiddleware.authorize('delete'), topicController.deleteTopic);

// Resource routes
app.get('/api/resources', authMiddleware.authenticate, authMiddleware.authorize('read'), resourceController.getAllResources);
app.get('/api/resources/:id', authMiddleware.authenticate, authMiddleware.authorize('read'), resourceController.getResourceById);
app.get('/api/topics/:topicId/resources', authMiddleware.authenticate, authMiddleware.authorize('read'), resourceController.getResourcesByTopicId);
app.post('/api/resources', authMiddleware.authenticate, authMiddleware.authorize('write'), resourceController.createResource);
app.put('/api/resources/:id', authMiddleware.authenticate, authMiddleware.authorize('write'), resourceController.updateResource);
app.delete('/api/resources/:id', authMiddleware.authenticate, authMiddleware.authorize('delete'), resourceController.deleteResource);

// User routes
app.get('/api/users', authMiddleware.authenticate, authMiddleware.authorize('manageUsers'), userController.getAllUsers);
app.get('/api/users/:id', authMiddleware.authenticate, authMiddleware.authorize('read'), userController.getUserById);
app.put('/api/users/:id', authMiddleware.authenticate, userController.updateUser);
app.delete('/api/users/:id', authMiddleware.authenticate, authMiddleware.authorize('manageUsers'), userController.deleteUser);
app.put('/api/users/:id/role', authMiddleware.authenticate, authMiddleware.authorize('manageUsers'), userController.promoteUser);

// Error handling middleware
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req: express.Request, res: express.Response) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(port, () => {
  console.log(`🚀 Dynamic Knowledge Base API started on port ${port}`);
  console.log(`📚 API Documentation available at http://localhost:${port}/health`);
  console.log(`📖 Use the endpoints listed in the health check for API operations`);
});
