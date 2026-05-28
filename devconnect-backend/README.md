# DevConnect Backend - Real-Time Developer Collaboration Platform

## 🚀 Quick Start Guide

### Prerequisites
- Java 17+
- MySQL 8.0+
- Maven 3.8+
- Git

### Database Setup

1. Create MySQL database:
```sql
CREATE DATABASE devconnect;
USE devconnect;
```

2. Update `application.properties` with your MySQL credentials:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/devconnect
spring.datasource.username=root
spring.datasource.password=your_password
```

### Installation & Running

1. Clone and navigate to backend directory:
```bash
cd devconnect-backend
```

2. Build the project:
```bash
mvn clean install
```

3. Run the application:
```bash
mvn spring-boot:run
```

Server will start on `http://localhost:8080`

### API Documentation

Access Swagger UI at: `http://localhost:8080/swagger-ui.html`

## 📋 REST API Endpoints

### Authentication
- **POST** `/api/auth/register` - Register new user
- **POST** `/api/auth/login` - Login and get JWT token
- **POST** `/api/auth/logout` - Logout

### Rooms
- **GET** `/api/rooms` - Get all active rooms
- **GET** `/api/rooms/{id}` - Get room details
- **POST** `/api/rooms` - Create new room
- **GET** `/api/rooms/search?keyword=java` - Search rooms
- **POST** `/api/rooms/{id}/join` - Join a room
- **POST** `/api/rooms/{id}/leave` - Leave a room
- **GET** `/api/rooms/user/joined` - Get user's joined rooms

### Users
- **GET** `/api/users/profile/{id}` - Get user profile
- **GET** `/api/users/username/{username}` - Get user by username
- **PUT** `/api/users/profile/{id}` - Update profile
- **POST** `/api/users/{id}/online` - Set online status

### Messages
- **GET** `/api/messages/room/{roomId}` - Get chat history
- **GET** `/api/messages/room/{roomId}/all` - Get all messages
- **GET** `/api/messages/room/{roomId}/count` - Get message count
- **DELETE** `/api/messages/{messageId}` - Delete message

## 🔌 WebSocket Endpoints (STOMP)

Connection: `ws://localhost:8080/ws/chat`

### Message Topics
- `/topic/messages/{roomId}` - Receive messages for a room
- `/topic/typing/{roomId}` - Typing indicators
- `/topic/users/{roomId}` - User join/leave events
- `/topic/onlineStatus` - Online status updates

### Send Messages
- `/app/chat.sendMessage/{roomId}` - Send a message
- `/app/chat.typing/{roomId}` - Send typing indicator
- `/app/chat.userJoined/{roomId}` - Notify user joined
- `/app/chat.userLeft/{roomId}` - Notify user left
- `/app/chat.updateOnlineStatus` - Update online status

## 🔐 Authentication

All endpoints (except `/api/auth/**`) require JWT token in Authorization header:
```
Authorization: Bearer <jwt_token>
```

## 📁 Project Structure

```
devconnect-backend/
├── src/main/java/com/devconnect/
│   ├── config/           # Spring configurations
│   ├── controller/       # REST controllers
│   ├── dto/             # Data transfer objects
│   ├── entity/          # JPA entities
│   ├── repository/      # Data access layer
│   ├── security/        # JWT & security
│   ├── service/         # Business logic
│   └── websocket/       # WebSocket handlers
├── src/main/resources/
│   └── application.properties
└── pom.xml
```

## 🛠️ Technology Stack

- **Spring Boot 3.1.5** - Framework
- **Spring Security** - Authentication & Authorization
- **JWT** - Token-based authentication
- **Spring WebSocket** - Real-time messaging
- **STOMP** - WebSocket sub-protocol
- **JPA/Hibernate** - ORM
- **MySQL** - Database
- **Swagger/OpenAPI** - API documentation

## 🧪 Testing Endpoints with Postman

1. **Register User**
```json
POST /api/auth/register
{
  "username": "developer1",
  "email": "dev@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

2. **Login**
```json
POST /api/auth/login
{
  "email": "dev@example.com",
  "password": "password123"
}
```

3. **Create Room** (with Bearer token)
```json
POST /api/rooms
{
  "roomName": "Java Discussion",
  "description": "Discuss Java programming"
}
```

## 📝 Environment Variables

Configure in `application.properties`:
- `jwt.secret` - JWT signing key
- `jwt.expiration` - Token expiration time (ms)
- `spring.datasource.url` - Database URL
- `spring.datasource.username` - DB username
- `spring.datasource.password` - DB password

## 🚀 Deployment

### Build for Production
```bash
mvn clean package -DskipTests
```

### Docker Deployment
```bash
docker build -t devconnect-backend .
docker run -p 8080:8080 devconnect-backend
```

## 🐛 Troubleshooting

**WebSocket Connection Issues**
- Check CORS configuration in `WebSocketConfig.java`
- Ensure proxy is not blocking WebSocket connections

**JWT Token Errors**
- Verify token format: `Bearer <token>`
- Check token expiration time in `application.properties`

**Database Connection Issues**
- Verify MySQL is running
- Check credentials in `application.properties`

## 📞 Support

For issues or questions, create an issue in the GitHub repository.

## 📄 License

MIT License - See LICENSE file for details
