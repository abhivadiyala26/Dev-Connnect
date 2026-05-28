# DevConnect Frontend - Real-Time Developer Collaboration Platform

## 🚀 Quick Start Guide

### Prerequisites
- Node.js 16+
- npm or yarn package manager
- Backend server running on `http://localhost:8080`

### Installation & Running

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

Frontend will open at `http://localhost:3000`

3. Build for production:
```bash
npm run build
```

## 📁 Project Structure

```
devconnect-frontend/
├── src/
│   ├── components/        # Reusable React components
│   │   ├── Navbar.jsx
│   │   ├── RoomCard.jsx
│   │   └── MessageBubble.jsx
│   ├── pages/            # Page components
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── ChatRoom.jsx
│   │   ├── RoomExplore.jsx
│   │   └── Profile.jsx
│   ├── services/         # API service layer
│   │   └── api.js
│   ├── store/            # Zustand state management
│   │   ├── authStore.js
│   │   └── websocketStore.js
│   ├── App.jsx           # Main app component
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

## 🛠️ Technology Stack

- **React 18** - UI library
- **React Router 6** - Client-side routing
- **Zustand** - State management
- **Axios** - HTTP client
- **SockJS & Stompjs** - WebSocket communication
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **React Hot Toast** - Notifications
- **Dayjs** - Date formatting
- **Vite** - Build tool

## 📋 Features Implemented

### Authentication
- ✅ User registration
- ✅ User login
- ✅ JWT token management
- ✅ Protected routes

### Real-time Chat
- ✅ WebSocket connection via STOMP
- ✅ Join multiple rooms
- ✅ Send/receive messages in real-time
- ✅ Chat history persistence
- ✅ Online status tracking
- ✅ User join/leave notifications

### Room Management
- ✅ Create new rooms
- ✅ Join/leave rooms
- ✅ Browse all available rooms
- ✅ Search rooms by name
- ✅ View room members count
- ✅ Room descriptions

### User Profile
- ✅ View profile information
- ✅ Update bio and GitHub link
- ✅ Profile picture display
- ✅ View joined rooms

### UI/UX
- ✅ Dark developer-themed UI
- ✅ Responsive design (mobile-friendly)
- ✅ Real-time message notifications
- ✅ Typing indicators
- ✅ Online status indicators
- ✅ Smooth animations

## 🔌 WebSocket Integration

The frontend connects to the backend via WebSocket using STOMP protocol at:
```
ws://localhost:8080/ws/chat
```

### Message Flow
1. User sends message → `/app/chat.sendMessage/{roomId}`
2. Backend processes → Broadcasts to `/topic/messages/{roomId}`
3. All connected clients receive message in real-time

## 🔐 Authentication Flow

1. User registers/logs in
2. Server returns JWT token
3. Token stored in localStorage
4. All API requests include `Authorization: Bearer <token>`
5. WebSocket connection authenticated with token

## 🎨 Styling Approach

- **Tailwind CSS** for utility-first styling
- **Dark theme** with slate color palette
- **Mobile-first responsive design**
- **Custom components** for consistency
- **Lucide icons** for visual elements

## 📱 Key Pages

### Login Page (`/login`)
- Email and password authentication
- Link to registration
- Demo credentials display

### Register Page (`/register`)
- Username, email, password fields
- Form validation
- Password confirmation
- Link to login

### Dashboard (`/dashboard`)
- User's joined rooms
- Create new room modal
- Quick access to chat
- Suggested rooms

### Chat Room (`/room/:roomId`)
- Real-time message display
- Message input with send button
- Room member count
- Leave room option
- Chat history loading

### Room Explore (`/explore`)
- Browse all available rooms
- Search functionality
- Join/leave buttons
- Room details (members, creator, description)

### Profile (`/profile`)
- View profile information
- Edit bio and GitHub link
- Profile picture display
- Save changes

## 🧪 Testing the Application

### Test User Registration
1. Go to `/register`
2. Fill in username, email, password
3. Confirm password matches
4. Click "Create Account"

### Test Login
1. Go to `/login`
2. Use registered credentials or demo account
3. Should redirect to dashboard

### Test Chat
1. Join a room from dashboard
2. Type message in input box
3. Click send or press Enter
4. Message should appear in real-time
5. Other users should see it instantly

### Test Room Management
1. Create new room from dashboard
2. Join room from Explore page
3. Leave room using "Leave" button
4. Room should be removed from "Your Rooms"

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
```bash
vercel
```

### Deploy to Netlify
```bash
netlify deploy --prod --dir=dist
```

### Environment Variables
Create `.env.local` in frontend root:
```
VITE_API_URL=http://localhost:8080/api
VITE_WS_URL=ws://localhost:8080
```

## 🐛 Troubleshooting

**WebSocket Connection Issues**
- Ensure backend is running on port 8080
- Check browser console for connection errors
- Verify CORS is properly configured in backend

**Token Errors**
- Clear localStorage: `localStorage.clear()`
- Re-login to get fresh token
- Check token expiration in application properties

**Messages Not Sending**
- Verify WebSocket is connected
- Check network tab in DevTools
- Ensure room is properly joined

**CORS Errors**
- Verify backend CORS configuration
- Check allowed origins in WebSocketConfig

## 📞 Support

For issues or feature requests, create an issue in the GitHub repository.

## 📄 License

MIT License - See LICENSE file for details

## 🔗 Links

- Backend README: `../devconnect-backend/README.md`
- Live API Docs: `http://localhost:8080/swagger-ui.html`
- WebSocket Connection: `ws://localhost:8080/ws/chat`
