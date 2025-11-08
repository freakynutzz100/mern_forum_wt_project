# Forum - Modern Community Platform

A full-stack forum application built with MERN stack, featuring user authentication, communities, posts, replies, and real-time interactions.

## Features

### 🔐 Authentication & User Management
- User registration and login
- Google OAuth integration
- Email verification with Nodemailer
- Password reset functionality
- User profiles with avatars and preferences
- Guest mode for browsing without registration

### 🏘️ Communities
- Create and manage communities
- Community rules and settings
- Member management with roles (member, moderator, admin)
- Community icons and banners
- Private and public communities

### 📝 Posts & Discussions
- Create posts with rich text content
- Multiple post types (questions, discussions, announcements, polls)
- Image uploads with Cloudinary integration
- Tags and categories
- Voting system (upvote/downvote)
- Bookmarking posts
- Post pinning and locking

### 💬 Replies & Comments
- Nested reply system
- Reply voting
- Mention system (@username)
- Image attachments in replies
- Accept answers for questions

### 🎨 User Experience
- Responsive design for all devices
- Dark and light mode support
- Real-time notifications
- Search functionality
- Trending posts and communities
- User reputation system with badges

### 🛡️ Security & Performance
- JWT authentication
- Rate limiting
- Input validation and sanitization
- CORS configuration
- Helmet security headers
- Image optimization

## Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Passport.js** for Google OAuth
- **Nodemailer** for email services
- **Cloudinary** for image storage
- **Multer** for file uploads
- **Express Validator** for input validation

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **TailwindCSS** for styling
- **React Router** for navigation
- **React Query** for data fetching
- **React Hook Form** for form handling
- **Lucide React** for icons
- **Framer Motion** for animations

## Project Structure

```
forum-project/
├── backend/
│   ├── src/
│   │   ├── config/          # Database, Cloudinary, Passport configs
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Auth, validation, upload middleware
│   │   ├── models/          # MongoDB models
│   │   └── routes/          # API routes
│   ├── server.js           # Main server file
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # React contexts
│   │   ├── hooks/          # Custom hooks
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utility functions
│   ├── index.html
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- Cloudinary account
- Google Cloud Console project (for OAuth)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd forum-project
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   
   # Copy environment file
   cp env.example .env
   
   # Edit .env with your configuration
   nano .env
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   
   # Copy environment file
   cp env.example .env
   
   # Edit .env with your configuration
   nano .env
   ```

4. **Environment Configuration**

   **Backend (.env)**
   ```env
   PORT=8000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/forum_db
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRE=7d
   
   # Google OAuth
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   GOOGLE_CALLBACK_URL=http://localhost:8000/api/auth/google/callback
   
   # Cloudinary
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   
   # Email
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   EMAIL_FROM=noreply@forum.com
   
   FRONTEND_URL=http://localhost:5173
   ```

   **Frontend (.env)**
   ```env
   VITE_API_URL=http://localhost:8000/api
   VITE_APP_NAME=Forum
   VITE_APP_DESCRIPTION=A modern forum platform
   ```

### Running the Application

1. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   ```

2. **Start Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   Server will run on http://localhost:8000

3. **Start Frontend Development Server**
   ```bash
   cd frontend
   npm run dev
   ```
   Frontend will run on http://localhost:5173

4. **Access the Application**
   Open your browser and navigate to http://localhost:5173

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `GET /api/auth/google` - Google OAuth login
- `POST /api/auth/forgotpassword` - Forgot password
- `PUT /api/auth/resetpassword/:token` - Reset password

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/me` - Update profile
- `POST /api/users/me/avatar` - Upload avatar
- `GET /api/users/search` - Search users

### Communities
- `GET /api/communities` - Get all communities
- `POST /api/communities` - Create community
- `GET /api/communities/:id` - Get community
- `PUT /api/communities/:id` - Update community
- `POST /api/communities/:id/join` - Join community
- `POST /api/communities/:id/leave` - Leave community

### Posts
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create post
- `GET /api/posts/:id` - Get post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/:id/vote` - Vote on post
- `POST /api/posts/:id/bookmark` - Bookmark post

### Replies
- `GET /api/replies/post/:postId` - Get post replies
- `POST /api/replies` - Create reply
- `PUT /api/replies/:id` - Update reply
- `DELETE /api/replies/:id` - Delete reply
- `POST /api/replies/:id/vote` - Vote on reply
- `POST /api/replies/:id/accept` - Accept reply

## Deployment

### Backend Deployment
1. Set up a MongoDB Atlas cluster
2. Deploy to platforms like Heroku, Railway, or DigitalOcean
3. Configure environment variables
4. Set up Cloudinary for image storage

### Frontend Deployment
1. Build the production version: `npm run build`
2. Deploy to platforms like Vercel, Netlify, or GitHub Pages
3. Configure environment variables
4. Update API URLs for production

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@forum.com or create an issue in the repository.

## Roadmap

- [ ] Real-time chat functionality
- [ ] Mobile app (React Native)
- [ ] Advanced moderation tools
- [ ] Analytics dashboard
- [ ] API rate limiting improvements
- [ ] Push notifications
- [ ] Multi-language support
- [ ] Advanced search with filters
- [ ] Post scheduling
- [ ] Community events
- [ ] User badges and achievements
- [ ] Content recommendation system
