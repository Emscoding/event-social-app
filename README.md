# Event Social App

Complete event-based social networking ecosystem with real-time location tracking.

## 🚀 Project Overview

EventSocial is a comprehensive platform that helps people connect at events. The project includes:

1. **Backend API** - Node.js/Express server with MongoDB
2. **Admin Dashboard** - React web app for platform management
3. **Landing Page** - Next.js marketing website
4. **Mobile App** (Coming Soon) - React Native mobile application

## 📁 Repository Structure

```
event-social-app/
├── backend/              # Backend API (Node.js + Express)
├── admin-dashboard/      # Admin Dashboard (React + Vite)
├── landing-page/         # Landing Page (Next.js)
└── README.md            # This file
```

## 🎯 Features

### Backend API
- User authentication (JWT)
- Admin dashboard API
- User & event management
- Real-time analytics
- Moderation tools
- Rate limiting & security

### Admin Dashboard
- Dashboard with real-time stats
- User management (view, suspend, delete)
- Event monitoring
- Analytics & charts
- Moderation tools
- Settings configuration

### Landing Page
- Beautiful hero section
- Feature showcase
- How it works guide
- App screenshots
- User testimonials
- Download CTAs
- Legal pages (Privacy, Terms, About)

## 🛠️ Tech Stack

### Backend
- Node.js & Express
- MongoDB & Mongoose
- JWT Authentication
- Redis (optional)
- Helmet & CORS

### Admin Dashboard
- React 18
- Vite
- Tailwind CSS
- Recharts
- React Router
- Axios

### Landing Page
- Next.js 14
- React 18
- Tailwind CSS
- Framer Motion
- React Icons

## 🚦 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB
- Git

### Quick Start

1. **Clone the repository**
```bash
git clone https://github.com/Emscoding/event-social-app.git
cd event-social-app
```

2. **Setup Backend**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

3. **Setup Admin Dashboard**
```bash
cd admin-dashboard
npm install
npm run dev
```

4. **Setup Landing Page**
```bash
cd landing-page
npm install
npm run dev
```

## 📚 Documentation

Each component has its own detailed README:

- [Backend API Documentation](./backend/README.md)
- [Admin Dashboard Documentation](./admin-dashboard/README.md)
- [Landing Page Documentation](./landing-page/README.md)

## 🔐 Security

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting on API endpoints
- Helmet security headers
- CORS configuration
- Input validation
- SQL injection prevention
- XSS protection

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Admin Dashboard
cd admin-dashboard
npm run test

# Landing Page
cd landing-page
npm run test
```

## 📦 Deployment

### Backend
Deploy to:
- Heroku
- AWS EC2
- DigitalOcean
- Railway

### Admin Dashboard
Deploy to:
- Vercel
- Netlify
- AWS S3 + CloudFront

### Landing Page
Deploy to:
- Vercel (recommended)
- Netlify
- AWS Amplify

## 🗺️ Roadmap

- [x] Backend API with admin routes
- [x] Admin Dashboard web app
- [x] Landing Page website
- [ ] Mobile app (React Native)
- [ ] Push notifications
- [ ] Payment integration
- [ ] Advanced analytics
- [ ] Multi-language support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Team

- Backend Development
- Frontend Development
- Mobile Development
- UI/UX Design

## 📞 Contact

- Website: https://eventsocial.com
- Email: hello@eventsocial.com
- Twitter: @eventsocial

## 🙏 Acknowledgments

- All contributors
- Open source community
- Beta testers

---

Made with ❤️ by the EventSocial Team