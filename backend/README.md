# Event Social App - Backend API

Backend API for the Event Social App with admin dashboard support.

## Features

- User authentication (register/login)
- Admin dashboard API
- User management
- Event monitoring
- Real-time analytics
- Moderation tools
- Role-based access control
- Rate limiting
- Audit logging

## Tech Stack

- Node.js & Express
- MongoDB & Mongoose
- JWT authentication
- Redis (optional)
- Rate limiting
- Helmet security

## Setup

### Prerequisites

- Node.js 18+
- MongoDB (local or cloud)
- Redis (optional)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your settings
```

3. Start MongoDB:
```bash
# If using local MongoDB
mongod
```

4. Run the server:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## Environment Variables

```env
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/event-social-app

# JWT
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d
ADMIN_JWT_SECRET=your-admin-secret-key

# Admin Credentials
ADMIN_EMAIL=admin@eventsocial.com
ADMIN_PASSWORD=changeme123

# API
API_RATE_LIMIT=100
```

## API Endpoints

### Public Routes

#### Health Check
```
GET /api/health
```

#### Authentication
```
POST /api/auth/register
POST /api/auth/login
```

### Admin Routes (Protected)

All admin routes require `Authorization: Bearer <token>` header with admin JWT.

#### Dashboard Stats
```
GET /api/admin/stats
```

Returns:
- Total users
- Active users today
- New users this week
- Total events
- Active events today
- Messages sent today
- Growth percentage
- Recent activity

#### User Management
```
GET /api/admin/users
GET /api/admin/users/:id
PUT /api/admin/users/:id/suspend
PUT /api/admin/users/:id/unsuspend
DELETE /api/admin/users/:id
```

Query parameters for `GET /api/admin/users`:
- `page` - Page number (default: 1)
- `limit` - Results per page (default: 20)
- `search` - Search by username, email, name
- `status` - Filter by status (active, suspended)
- `sortBy` - Sort field (default: createdAt)
- `sortOrder` - asc or desc (default: desc)

#### Event Management
```
GET /api/admin/events
GET /api/admin/events/:id
DELETE /api/admin/events/:id
```

Query parameters for `GET /api/admin/events`:
- `page` - Page number
- `limit` - Results per page
- `search` - Search by title, description
- `category` - Filter by category
- `startDate` - Filter by start date
- `endDate` - Filter by end date

#### Moderation
```
GET /api/admin/reports
```

Returns list of reported users with report counts and details.

#### Analytics
```
GET /api/admin/analytics/user-growth?days=30
GET /api/admin/analytics/event-categories
GET /api/admin/analytics/message-volume?days=30
```

## Creating an Admin User

### Option 1: Direct Database Insert

Connect to MongoDB and create an admin user:

```javascript
// In MongoDB shell or using a script
db.users.insertOne({
  username: "admin",
  email: "admin@eventsocial.com",
  password: "$2a$10$...", // bcrypt hash of password
  role: "admin",
  status: "active",
  profile: {
    firstName: "Admin",
    lastName: "User"
  },
  createdAt: new Date(),
  updatedAt: new Date()
});
```

### Option 2: Register then Promote

1. Register a normal user via `/api/auth/register`
2. Update the user role in database:
```javascript
db.users.updateOne(
  { email: "youremail@example.com" },
  { $set: { role: "admin" } }
);
```

## Security Features

- JWT-based authentication
- Role-based access control
- Rate limiting (100 requests per 15 min)
- Admin route rate limiting (50 requests per 15 min)
- Helmet security headers
- Password hashing with bcrypt
- Audit logging for admin actions
- Soft delete for users

## Development

### Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── middleware/
│   │   └── adminAuth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Event.js
│   │   └── Message.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── admin.js
│   └── server.js
├── package.json
└── .env
```

### Adding New Routes

1. Create route file in `src/routes/`
2. Import in `server.js`
3. Add route with `app.use('/api/routename', routeHandler)`

## Error Handling

All endpoints return consistent JSON responses:

Success:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

Error:
```json
{
  "success": false,
  "message": "Error description"
}
```

## Audit Logging

Admin actions are logged with:
- Admin user ID
- Action type
- Timestamp
- Details (user ID, reason, etc.)

Currently logs to console. Implement database logging as needed.

## Rate Limiting

- General API: 100 requests per 15 minutes
- Admin API: 50 requests per 15 minutes
- Configurable via `API_RATE_LIMIT` environment variable

## Production Deployment

1. Set `NODE_ENV=production`
2. Use strong JWT secrets
3. Configure MongoDB connection (MongoDB Atlas recommended)
4. Set up Redis for session management (optional)
5. Configure reverse proxy (nginx)
6. Enable SSL/TLS
7. Set up monitoring and logging
8. Configure firewall rules

## Testing

```bash
# Install test dependencies
npm install --save-dev jest supertest

# Run tests
npm test
```

## License

MIT

## Support

For issues and questions, please open a GitHub issue.
