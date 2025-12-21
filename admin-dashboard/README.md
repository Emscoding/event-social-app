# Admin Dashboard - Event Social App

Modern admin dashboard for managing users, events, and monitoring the Event Social App platform.

## Features

- **Dashboard**: Real-time stats and activity overview
- **User Management**: View, search, suspend, and delete users
- **Event Monitoring**: Track all events and attendance
- **Analytics**: Visual data with charts and graphs
- **Moderation**: Handle reported users and take action
- **Settings**: Platform configuration

## Tech Stack

- React 18
- Vite (fast build tool)
- React Router v6
- Tailwind CSS
- Recharts (analytics)
- Axios (API calls)
- React Icons
- React Toastify (notifications)

## Setup

### Prerequisites

- Node.js 18+
- Backend API running (see `/backend`)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

The dashboard will open at `http://localhost:3001`

3. Login with admin credentials:
- Create an admin user in the backend first
- Use your admin email and password

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Project Structure

```
admin-dashboard/
├── src/
│   ├── components/          # Reusable components
│   │   ├── Sidebar.jsx     # Navigation sidebar
│   │   ├── StatCard.jsx    # Dashboard stat cards
│   │   ├── UserTable.jsx   # User list table
│   │   ├── EventTable.jsx  # Event list table
│   │   ├── Chart.jsx       # Chart components
│   │   └── Modal.jsx       # Modal dialog
│   ├── pages/              # Page components
│   │   ├── Dashboard.jsx   # Main dashboard
│   │   ├── Users.jsx       # User management
│   │   ├── Events.jsx      # Event management
│   │   ├── Analytics.jsx   # Analytics & charts
│   │   ├── Moderation.jsx  # Report handling
│   │   ├── Settings.jsx    # Settings page
│   │   └── Login.jsx       # Admin login
│   ├── services/           # API services
│   │   ├── api.js          # Axios instance
│   │   └── auth.js         # Authentication
│   ├── utils/              # Utility functions
│   │   └── helpers.js      # Helper functions
│   ├── styles/             # CSS styles
│   │   └── index.css       # Global styles
│   ├── App.jsx             # Main app component
│   └── main.jsx            # Entry point
├── index.html              # HTML template
├── package.json            # Dependencies
├── vite.config.js          # Vite configuration
├── tailwind.config.js      # Tailwind configuration
└── README.md               # This file
```

## Features Overview

### Dashboard Page
- Total users with growth percentage
- Active events today
- Messages sent today
- New registrations this week
- User growth chart (30 days)
- Recent users and events list
- Auto-refreshes every 30 seconds

### Users Page
- Searchable and filterable user list
- Sort by various fields
- User status badges (active/suspended/deleted)
- Actions: View details, Suspend, Unsuspend, Delete
- Pagination
- Export to CSV
- Real-time search with debouncing

### Events Page
- All events with attendee counts
- Filter by category and search
- View detailed event information
- See checked-in attendees
- Delete events
- Pagination

### Analytics Page
- User growth chart (last 7/30/90 days)
- Events by category (bar chart)
- Message volume over time
- Summary statistics
- Most popular category highlight

### Moderation Page
- List of reported users
- Report count and details
- Actions: Suspend user or dismiss report
- Report history with timestamps
- Pagination

### Settings Page
- General settings
- API configuration
- Database health status
- Feature flags
- Platform configuration

## API Integration

All endpoints connect to the backend API at `/api/admin/*`:

- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/users` - User list with pagination
- `GET /api/admin/users/:id` - User details
- `PUT /api/admin/users/:id/suspend` - Suspend user
- `PUT /api/admin/users/:id/unsuspend` - Unsuspend user
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/events` - Event list with pagination
- `GET /api/admin/events/:id` - Event details
- `DELETE /api/admin/events/:id` - Delete event
- `GET /api/admin/reports` - Moderation reports
- `GET /api/admin/analytics/user-growth` - User growth data
- `GET /api/admin/analytics/event-categories` - Event category data
- `GET /api/admin/analytics/message-volume` - Message volume data

## Authentication

- Admin login with email/password
- JWT token stored in localStorage
- Auto-redirect to login if token expires
- Protected routes with PrivateRoute component
- Admin role verification

## Styling

- Tailwind CSS for utility-first styling
- Custom color palette
- Responsive design (mobile, tablet, desktop)
- Dark sidebar with light main content
- Consistent spacing and typography
- Loading spinners
- Toast notifications

## Development

### Adding a New Page

1. Create page component in `src/pages/`
2. Add route in `src/App.jsx`
3. Add navigation item in `src/components/Sidebar.jsx`

### Adding a New Chart

1. Import chart component from `src/components/Chart.jsx`
2. Fetch data from API
3. Pass data to chart component

### Customizing Styles

Edit `tailwind.config.js` to customize:
- Colors
- Fonts
- Spacing
- Breakpoints

## Production Build

1. Build the app:
```bash
npm run build
```

2. The build output will be in the `dist/` directory

3. Deploy to:
- Vercel
- Netlify
- AWS S3 + CloudFront
- Any static hosting service

## Environment Variables

The app proxies API requests to `http://localhost:5000` in development.

For production, configure the API URL in `vite.config.js` or use environment variables.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT

## Support

For issues and questions, contact the development team or open a GitHub issue.
