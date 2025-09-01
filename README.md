# Dynamic Knowledge Base System

A comprehensive RESTful API for managing interconnected topics and resources with version control, user roles, and permissions. Built with TypeScript, following advanced OOP principles and design patterns.

## 🚀 Features

### Core Functionality
- **Hierarchical Topic Management**: Create and manage topics with parent-child relationships
- **Version Control**: Complete versioning system for topics with history tracking
- **Resource Management**: Associate external resources (videos, articles, PDFs) with topics
- **User Management**: Role-based access control (Admin, Editor, Viewer)
- **Custom Algorithms**: Shortest path finding between topics in hierarchy

### Advanced Architecture
- **Design Patterns**: Factory, Strategy, and Composite patterns implementation
- **SOLID Principles**: Clean, maintainable, and scalable code structure
- **In-Memory Database**: Fast, efficient data storage for demonstration
- **Comprehensive Testing**: Unit and integration tests with high coverage

## 📋 Requirements

- Node.js 16+ 
- TypeScript 5+
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd dynamic-knowledge-base
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the project**
   ```bash
   npm run build
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Run tests**
   ```bash
   npm test
   ```

## 🏃‍♂️ Quick Start

### 1. Start the Server
```bash
npm run dev
```
The API will be available at `http://localhost:3000`

### 2. Register a User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "Editor"
  }'
```

### 3. Login and Get Token
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 4. Create a Topic
```bash
curl -X POST http://localhost:3000/api/topics \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "name": "Introduction to Node",
    "content": "Comprehensive guide to Nodejs"
  }'
```

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Topic Endpoints
- `GET /api/topics` - Get all topics
- `GET /api/topics/:id` - Get topic by ID
- `POST /api/topics` - Create new topic
- `PUT /api/topics/:id` - Update topic (creates new version)
- `DELETE /api/topics/:id` - Delete topic (Admin only)
- `GET /api/topics/:id/versions` - Get all versions of a topic
- `GET /api/topics/:id/versions/:version` - Get specific version
- `GET /api/topics/:id/hierarchy` - Get topic hierarchy tree
- `GET /api/topics/path?fromId=:id&toId=:id` - Find shortest path between topics
- `GET /api/topics/roots` - Get root topics (no parent)

### Resource Endpoints
- `GET /api/resources` - Get all resources
- `GET /api/resources/:id` - Get resource by ID
- `POST /api/resources` - Create new resource
- `PUT /api/resources/:id` - Update resource
- `DELETE /api/resources/:id` - Delete resource (Admin only)
- `GET /api/topics/:topicId/resources` - Get resources for a topic

### User Management Endpoints
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user profile
- `DELETE /api/users/:id` - Delete user (Admin only)
- `PUT /api/users/:id/role` - Update user role (Admin only)

## 🏗️ Architecture

### Design Patterns

#### Factory Pattern
Creates different types of entities and versions:
```typescript
const factory = new ConcreteEntityFactory();
const topic = factory.createTopic(topicData);

const versionedFactory = new VersionedTopicFactory();
const newVersion = versionedFactory.createTopic(updateData, originalTopic);
```

#### Strategy Pattern
Handles role-based permissions:
```typescript
const permissionContext = new PermissionContext({ userId, userRole });
const canWrite = permissionContext.canWrite();
```

#### Composite Pattern
Manages hierarchical topic structures:
```typescript
const hierarchy = await topicService.getTopicHierarchy(topicId);
console.log(hierarchy.display()); // Shows tree structure
```

### Core Classes

#### Models
- **BaseEntity**: Abstract base class for all entities
- **Topic**: Hierarchical topics with versioning
- **Resource**: External resources linked to topics  
- **User**: Users with role-based permissions

#### Services
- **TopicService**: Business logic for topic management
- **ResourceService**: Resource management operations
- **UserService**: User management and authentication

#### Repositories
- **InMemoryTopicRepository**: Topic data persistence
- **InMemoryResourceRepository**: Resource data persistence
- **InMemoryUserRepository**: User data persistence

## 🧪 Testing

### Run All Tests
```bash
npm test
```

### Run Tests with Coverage
```bash
npm run test:coverage
```

### Test Categories
- **Unit Tests**: Individual component testing
- **Integration Tests**: API endpoint testing
- **Service Tests**: Business logic validation

### Key Test Areas
- Model validation and behavior
- Service layer functionality
- Repository operations
- Permission system
- Version control system
- Hierarchy management
- Custom algorithms


---

## 📚 Complete Documentation

This project includes comprehensive documentation for different purposes:

### 📖 **Technical Documentation**

### 🎯 **Quick Reference**
- **README.md** (this file) - Project overview and quick start guide

---

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:
```
PORT=3000
NODE_ENV=development
```

### TypeScript Configuration
The project uses strict TypeScript settings for maximum type safety:
- Strict mode enabled
- All type checks enforced
- ES2020 target with modern features

## 📊 Key Algorithms

### Shortest Path Algorithm
Custom breadth-first search implementation to find the shortest path between topics in the hierarchy:

```typescript
async findShortestPath(fromId: string, toId: string): Promise<string[]> {
  // Custom BFS implementation without external libraries
  // Returns array of topic IDs representing the shortest path
}
```

### Version Control System
Each topic update creates a new version while preserving history:
- Immutable version storage
- Fast version retrieval
- Complete audit trail

### Hierarchical Tree Traversal
Recursive algorithms for building and navigating topic hierarchies:
- Parent-child relationship management
- Ancestor/descendant queries
- Tree structure visualization

## 🛡️ Security Features

### Authentication
- Simple token-based authentication
- Secure password hashing
- Session management

### Authorization
- Role-based access control (RBAC)
- Permission-based API protection
- Resource-level security

### Data Validation
- Comprehensive input validation
- Type safety with TypeScript
- Error handling and logging

## 🚦 Error Handling

Comprehensive error handling throughout the application:
- Validation errors with field-specific messages
- Authentication and authorization errors
- Business logic errors
- Database operation errors
- Network and system errors

## 📈 Performance

### In-Memory Database
- Fast read/write operations
- Efficient indexing for common queries
- Optimized data structures

### Caching Strategy
- Repository-level caching
- Efficient object cloning
- Memory-conscious operations

## 🔄 Version Control Features

### Topic Versioning
- Automatic version creation on updates
- Version history preservation
- Rollback capabilities
- Version comparison

### Change Tracking
- Creation and modification timestamps
- User attribution for changes
- Complete audit trail

## 👥 User Roles

### Viewer
- Read access to topics and resources
- Cannot create or modify content

### Editor  
- Read and write access
- Can create and update topics/resources
- Cannot delete content or manage users

### Admin
- Full system access
- User management capabilities
- Delete permissions
- System administration

## 📝 API Examples

### Creating a Hierarchical Structure
```bash
# Create parent topic
curl -X POST http://localhost:3000/api/topics \
  -H "Authorization: Bearer <token>" \
  -d '{"name": "Programming", "content": "Programming concepts"}'

# Create child topic
curl -X POST http://localhost:3000/api/topics \
  -H "Authorization: Bearer <token>" \
  -d '{"name": "JavaScript", "content": "JS programming", "parentTopicId": "<parent-id>"}'
```

### Finding Path Between Topics
```bash
curl "http://localhost:3000/api/topics/path?fromId=<topic1>&toId=<topic2>" \
  -H "Authorization: Bearer <token>"
```

### Adding Resources to Topics
```bash
curl -X POST http://localhost:3000/api/resources \
  -H "Authorization: Bearer <token>" \
  -d '{
    "topicId": "<topic-id>",
    "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
    "description": "MDN JavaScript Documentation",
    "type": "article"
  }'
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🎯 Future Enhancements

- Real database integration (PostgreSQL/MongoDB)
- JWT-based authentication
- Rate limiting and throttling
- API documentation with Swagger
- GraphQL API support
- Real-time updates with WebSockets
- Full-text search capabilities
- Export/import functionality
- Advanced analytics and reporting
