# API Documentation

Base URL: `http://localhost:3000/api`

All authenticated endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Authentication

### Register
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123",
  "username": "johndoe",
  "dateOfBirth": "1990-01-01",
  "displayName": "John Doe" // optional
}

Response 201:
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "johndoe",
    "displayName": "John Doe"
  },
  "accessToken": "jwt-token",
  "refreshToken": "refresh-token"
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123"
}

Response 200:
{
  "user": { ... },
  "accessToken": "jwt-token",
  "refreshToken": "refresh-token"
}
```

### Refresh Token
```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}

Response 200:
{
  "accessToken": "new-jwt-token"
}
```

### Logout
```http
POST /auth/logout
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}

Response 200:
{
  "message": "Logged out successfully"
}
```

### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>

Response 200:
{
  "id": "uuid",
  "email": "user@example.com",
  "username": "johndoe",
  "displayName": "John Doe",
  "bio": "...",
  "profilePhotoUrl": "...",
  "locationSharingEnabled": true,
  "showAge": false,
  "allowMessagesFrom": "checked_in"
}
```

## Events

### Search Events
```http
GET /events/search?latitude=40.7128&longitude=-74.0060&radius=25&startDate=2024-01-01T00:00:00Z

Query Parameters:
- latitude (required): Latitude coordinate
- longitude (required): Longitude coordinate
- radius (optional): Search radius in miles (default: 25)
- startDate (optional): ISO 8601 date

Response 200:
{
  "events": [
    {
      "id": "event-id",
      "name": "Tech Networking Mixer",
      "description": "...",
      "startTime": "2024-01-01T19:00:00Z",
      "endTime": "2024-01-01T22:00:00Z",
      "venueName": "Tech Hub",
      "venueAddress": "123 Main St",
      "latitude": 40.7128,
      "longitude": -74.0060,
      "url": "https://...",
      "imageUrl": "https://...",
      "category": "Technology",
      "organizerName": "Tech Community"
    }
  ]
}
```

### Get Event Details
```http
GET /events/:eventId

Response 200:
{
  "id": "event-id",
  "name": "...",
  "description": "...",
  "startTime": "...",
  "endTime": "...",
  "venueName": "...",
  "venueAddress": "...",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "url": "...",
  "imageUrl": "...",
  "category": "...",
  "organizerName": "...",
  "attendeeCount": 42
}
```

### Get Event Attendees
```http
GET /events/:eventId/attendees?page=1&limit=20

Response 200:
{
  "data": [
    {
      "id": "user-id",
      "username": "johndoe",
      "displayName": "John Doe",
      "profilePhotoUrl": "...",
      "checkedInAt": "2024-01-01T18:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 42,
    "totalPages": 3,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Get Nearby Events
```http
GET /events/nearby
Authorization: Bearer <token>

Response 200:
{
  "events": [ ... ]
}
```

## Check-ins

### Check In to Event
```http
POST /checkins/:eventId
Authorization: Bearer <token>
Content-Type: application/json

{
  "latitude": 40.7128,
  "longitude": -74.0060
}

Response 200:
{
  "checkInId": "uuid",
  "eventId": "event-id",
  "eventName": "Tech Networking Mixer",
  "checkedInAt": "2024-01-01T18:00:00Z"
}
```

### Check Out
```http
DELETE /checkins/:eventId
Authorization: Bearer <token>

Response 200:
{
  "message": "Checked out successfully"
}
```

### Get My Check-ins
```http
GET /checkins/my
Authorization: Bearer <token>

Response 200:
{
  "checkIns": [
    {
      "id": "uuid",
      "eventId": "event-id",
      "eventName": "...",
      "venueName": "...",
      "eventStartTime": "...",
      "checkedInAt": "..."
    }
  ]
}
```

### Get Nearby Users at Event
```http
GET /checkins/:eventId/nearby
Authorization: Bearer <token>

Response 200:
{
  "nearbyUsers": [
    {
      "userId": "uuid",
      "username": "janedoe",
      "displayName": "Jane Doe",
      "distanceMeters": 150.5,
      "latitude": 40.7130,
      "longitude": -74.0062
    }
  ]
}
```

### Update Location
```http
PUT /checkins/location
Authorization: Bearer <token>
Content-Type: application/json

{
  "latitude": 40.7128,
  "longitude": -74.0060,
  "accuracy": 10.5 // optional
}

Response 200:
{
  "message": "Location updated",
  "location": {
    "latitude": 40.7129, // fuzzed
    "longitude": -74.0061 // fuzzed
  }
}
```

## Messages

### Send Message
```http
POST /messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "receiverId": "user-uuid",
  "content": "Hello!",
  "eventId": "event-id" // optional, will auto-detect shared event
}

Response 200:
{
  "messageId": "uuid",
  "sentAt": "2024-01-01T19:00:00Z",
  "expiresAt": "2024-01-02T19:00:00Z"
}
```

### Get Messages (Conversation)
```http
GET /messages/:userId?page=1&limit=50
Authorization: Bearer <token>

Response 200:
{
  "data": [
    {
      "id": "uuid",
      "senderId": "user-id",
      "receiverId": "user-id",
      "senderUsername": "johndoe",
      "content": "Hello!",
      "isRead": true,
      "createdAt": "...",
      "expiresAt": "...",
      "isSentByMe": true
    }
  ],
  "pagination": { ... }
}
```

### Get All Conversations
```http
GET /messages/conversations
Authorization: Bearer <token>

Response 200:
{
  "conversations": [
    {
      "userId": "user-id",
      "username": "janedoe",
      "displayName": "Jane Doe",
      "profilePhotoUrl": "...",
      "lastMessage": "Hello!",
      "lastMessageAt": "...",
      "unreadCount": 3
    }
  ]
}
```

### Delete Message
```http
DELETE /messages/:messageId
Authorization: Bearer <token>

Response 200:
{
  "message": "Message deleted"
}
```

## Users

### Get User Profile
```http
GET /users/:userId
Authorization: Bearer <token> // optional

Response 200:
{
  "id": "uuid",
  "username": "johndoe",
  "displayName": "John Doe",
  "profilePhotoUrl": "...",
  "age": 30, // only if showAge is true
  "locationSharingEnabled": true
}
```

### Update Profile
```http
PUT /users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "displayName": "John D.",
  "bio": "Tech enthusiast",
  "profilePhotoUrl": "https://..."
}

Response 200:
{
  "id": "uuid",
  "username": "johndoe",
  "displayName": "John D.",
  "bio": "Tech enthusiast",
  "profilePhotoUrl": "..."
}
```

### Update Privacy Settings
```http
PUT /users/privacy
Authorization: Bearer <token>
Content-Type: application/json

{
  "locationSharingEnabled": true,
  "showAge": false,
  "allowMessagesFrom": "checked_in" // "checked_in", "everyone", "none"
}

Response 200:
{
  "locationSharingEnabled": true,
  "showAge": false,
  "allowMessagesFrom": "checked_in"
}
```

### Block User
```http
POST /users/:userId/block
Authorization: Bearer <token>

Response 200:
{
  "message": "User blocked successfully"
}
```

### Unblock User
```http
DELETE /users/:userId/block
Authorization: Bearer <token>

Response 200:
{
  "message": "User unblocked successfully"
}
```

### Get Blocked Users
```http
GET /users/blocked/list
Authorization: Bearer <token>

Response 200:
{
  "blockedUsers": [
    {
      "id": "uuid",
      "username": "...",
      "displayName": "...",
      "blockedAt": "..."
    }
  ]
}
```

### Delete Account
```http
DELETE /users/account
Authorization: Bearer <token>

Response 200:
{
  "message": "Account deleted successfully"
}
```

## Error Responses

All endpoints may return these error responses:

```json
{
  "error": "Error message"
}
```

Common status codes:
- `400` - Bad Request (validation failed)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (blocked or insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error
