# Event Social App

🎉 **Production-ready backend for location-based event social networking**

Connect with people at events through real-time location tracking, proximity-based messaging, and privacy-first design.

## 🚀 Features

- **Event Discovery**: Find nearby events via Eventbrite API
- **Smart Check-ins**: Check in to events within 20km radius
- **Real-Time Map**: See attendees on a live map (Uber-style)
- **Proximity Messaging**: Message people at the same event when nearby
- **Privacy First**: Location fuzzing, user blocking, 18+ age verification
- **Real-Time Updates**: WebSocket support for live location and messages

## 📦 Project Structure

```
event-social-app/
├── backend/          # Production-ready Node.js API (✅ Complete)
│   ├── src/          # Application source code
│   ├── database/     # Database schema and migrations
│   ├── scripts/      # Deployment and maintenance scripts
│   └── docs/         # Complete documentation
└── mobile/           # React Native mobile app (Coming soon)
```

## 🏃 Quick Start

### Backend API

```bash
cd backend

# Option 1: Docker (Recommended)
npm run docker:up
docker exec -it backend-app-1 npm run migrate

# Option 2: Local Development
npm install
cp .env.example .env
# Edit .env with your settings
npm run migrate
npm run dev

# Access API
curl http://localhost:3000/api/health
```

See [backend/README.md](./backend/README.md) for complete documentation.

## 📚 Documentation

- **[API Documentation](./backend/API.md)** - Complete REST API reference
- **[Deployment Guide](./backend/DEPLOYMENT.md)** - Production deployment instructions
- **[Launch Checklist](./backend/LAUNCH_CHECKLIST.md)** - Pre-launch verification
- **[Security Guide](./backend/SECURITY.md)** - Security best practices
- **[Mapbox Token](./backend/MAPBOX_TOKEN.md)** - Map integration guide

## 🛠️ Tech Stack

**Backend:**
- Node.js 18+ with Express
- PostgreSQL 14+ with PostGIS (geospatial queries)
- Redis 7+ (caching & sessions)
- Socket.IO (real-time features)
- JWT authentication
- Docker & Docker Compose
- PM2 (process management)

**Upcoming Mobile:**
- React Native
- Mapbox for maps
- Socket.IO client
- AsyncStorage

## ✨ Key Features

### Location & Privacy
- Real locations fuzzed by 75m for privacy
- Users can disable location sharing
- Block users to prevent interactions
- Age verification (18+ only)

### Events & Check-ins
- Search events by location (25 mile radius)
- Check in when within 20km of event
- Auto check-out after 4 hours of inactivity
- See nearby users at same event

### Messaging
- Message users at same event
- Proximity-based messaging (1 mile radius)
- Messages auto-expire after 24 hours
- Privacy controls for who can message you

### Real-Time
- Live location updates via WebSocket
- Real-time check-in notifications
- Typing indicators
- Online/offline status

## 🔒 Security

- JWT with refresh tokens
- bcrypt password hashing
- Rate limiting on all endpoints
- Input validation with express-validator
- SQL injection prevention
- XSS protection with Helmet.js
- HTTPS enforced in production

## 🚀 Deployment

```bash
# Docker deployment
cd backend
npm run docker:build
npm run docker:up

# Traditional deployment with PM2
npm run pm2:start

# Health check
curl http://your-domain.com/api/health
```

See [DEPLOYMENT.md](./backend/DEPLOYMENT.md) for detailed instructions.

## 📊 API Endpoints

**Authentication:**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

**Events:**
- `GET /api/events/search` - Search nearby events
- `GET /api/events/:eventId` - Get event details
- `GET /api/events/:eventId/attendees` - Get attendees

**Check-ins:**
- `POST /api/checkins/:eventId` - Check in to event
- `GET /api/checkins/my` - Get my active check-ins
- `PUT /api/checkins/location` - Update location

**Messages:**
- `POST /api/messages` - Send message
- `GET /api/messages/:userId` - Get conversation
- `GET /api/messages/conversations` - Get all conversations

See [API.md](./backend/API.md) for complete API documentation.

## 🎯 Development Status

- ✅ **Backend API** - Production ready (43 files)
- ✅ **Database Schema** - Complete with PostGIS
- ✅ **Authentication** - JWT with refresh tokens
- ✅ **Real-Time** - WebSocket implementation
- ✅ **Documentation** - Comprehensive guides
- ✅ **Docker** - Production deployment ready
- 🔄 **Mobile App** - Coming soon
- 🔄 **Admin Dashboard** - Planned

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- Eventbrite API for event data
- Mapbox for mapping (token included)
- PostGIS for geospatial queries
- All open-source contributors

## 📧 Support

For issues and questions:
- GitHub Issues
- Documentation in `/backend` folder

---

**Status**: Backend production-ready ✅ | Mobile app in development 🔄

Built with ❤️ by Emscoding