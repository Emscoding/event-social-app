# Event Social App - Backend

Production-ready backend for a location-based event social networking application.

## 🚀 Features

- **Event Discovery**: Search nearby events via Eventbrite API integration
- **Location-Based Check-ins**: Check in to events within 20km radius
- **Real-Time Map**: See other attendees on a live map (Uber-style)
- **Proximity Messaging**: Message users at the same event when nearby
- **Privacy Controls**: Location fuzzing, blocking, age verification (18+)
- **WebSocket Support**: Real-time updates for locations and messages
- **Production Ready**: Docker, PM2, health checks, logging, monitoring

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 14+ with PostGIS extension
- Redis 7+
- Docker & Docker Compose (optional)

## 🏗️ Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone repository
git clone <repo-url>
cd event-social-app/backend

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Start all services
npm run docker:up

# Run migrations
docker exec -it backend-app-1 npm run migrate

# View logs
npm run docker:logs
```

The API will be available at `http://localhost:3000/api`

### Option 2: Local Development

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your database and Redis URLs

# Run migrations
npm run migrate

# Start development server
npm run dev
```

## 🔧 Configuration

### Environment Variables

See `.env.example` for all available configuration options.

**Required:**
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis connection string
- `JWT_SECRET`: Secret for JWT tokens (64+ characters)
- `JWT_REFRESH_SECRET`: Secret for refresh tokens (64+ characters)

**Optional:**
- `EVENTBRITE_API_TOKEN`: For real event data (uses mock data if not set)
- `PORT`: Server port (default: 3000)
- Location settings, messaging settings, security settings

### Database Setup

The database uses PostGIS for geospatial queries:

```bash
# Run migrations to create schema
npm run migrate
```

This creates:
- Users with privacy settings
- Events with spatial indexing
- Check-ins and locations
- Messages with auto-expiry
- Blocks for privacy
- Audit logs

## 📚 API Documentation

See [API.md](./API.md) for complete API documentation.

### Quick Reference

**Authentication:**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

**Events:**
- `GET /api/events/search` - Search events by location
- `GET /api/events/:eventId` - Get event details
- `GET /api/events/:eventId/attendees` - Get attendees

**Check-ins:**
- `POST /api/checkins/:eventId` - Check in to event
- `DELETE /api/checkins/:eventId` - Check out
- `GET /api/checkins/my` - Get my active check-ins
- `PUT /api/checkins/location` - Update location

**Messages:**
- `POST /api/messages` - Send message
- `GET /api/messages/:userId` - Get conversation
- `GET /api/messages/conversations` - Get all conversations

**Users:**
- `GET /api/users/:userId` - Get user profile
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/privacy` - Update privacy settings
- `POST /api/users/:userId/block` - Block user

## 🔌 WebSocket Events

Connect to WebSocket with JWT token:

```javascript
const socket = io('http://localhost:3000', {
  auth: { token: 'your-jwt-token' }
});
```

**Events:**
- `join_event` - Join event room
- `leave_event` - Leave event room
- `update_location` - Update real-time location
- `user_checked_in` - User checked in notification
- `location_update` - User location updated
- `new_message` - New message received
- `typing_start` / `typing_stop` - Typing indicators

## 🏭 Production Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

### Using PM2

```bash
# Start with PM2
npm run pm2:start

# Monitor
pm2 status
pm2 logs event-social-backend

# Restart
npm run pm2:restart

# Stop
npm run pm2:stop
```

### Using Docker

```bash
# Build image
npm run docker:build

# Start all services
npm run docker:up

# Stop all services
npm run docker:down
```

## 🛠️ Scripts

- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server
- `npm run migrate` - Run database migrations
- `npm run pm2:start` - Start with PM2 in production
- `npm run docker:up` - Start Docker services
- `./scripts/backup-db.sh` - Backup database
- `./scripts/restore-db.sh <file>` - Restore database
- `./scripts/health-check.sh` - Check application health
- `./scripts/deploy.sh` - Deploy to production

## 🔒 Security

- **Authentication**: JWT with refresh tokens
- **Password Hashing**: bcrypt with configurable rounds
- **Rate Limiting**: Configurable per endpoint
- **Input Validation**: express-validator on all inputs
- **SQL Injection**: Parameterized queries
- **XSS Protection**: Helmet.js security headers
- **Privacy**: Location fuzzing (75m default)
- **Age Verification**: 18+ required
- **Blocking**: User blocking system

## 📊 Monitoring

- **Health Check**: `GET /api/health`
- **Logs**: JSON logs in `logs/` directory
- **PM2 Monitoring**: `pm2 monit`
- **Docker Logs**: `docker-compose logs -f`

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run linter
npm run lint
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues and questions:
- GitHub Issues: [Create an issue]
- Documentation: See docs in this repository

## 📈 Roadmap

- [ ] Comprehensive test suite
- [ ] Rate limiting per user
- [ ] Push notifications
- [ ] Admin dashboard
- [ ] Analytics and metrics
- [ ] Email verification
- [ ] Social media authentication
- [ ] Event recommendations based on preferences

## 🙏 Acknowledgments

- Eventbrite API for event data
- PostGIS for geospatial queries
- Socket.IO for real-time features
- All open-source dependencies

---

Built with ❤️ by Emscoding
