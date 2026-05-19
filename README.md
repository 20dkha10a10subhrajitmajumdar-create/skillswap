# SkillSwap — Peer-to-Peer Skill Exchange Platform

A full-stack MERN application where users barter skills — teach guitar, learn Python. No money, no fluff.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, Tailwind CSS v4, Redux Toolkit, Framer Motion |
| Backend | Node.js, Express.js, Socket.IO |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT (access + refresh tokens), bcryptjs, HTTP-only cookies |
| Storage | Cloudinary (images, files) |
| Email | Nodemailer (Gmail SMTP) |
| Real-time | Socket.IO (chat, typing, online status) |

## Project Structure

```
skillexchange2/
├── client/          ← React frontend (Vite)
└── server/          ← Express backend
    ├── config/      ← DB, Cloudinary, constants
    ├── controllers/ ← Business logic
    ├── middleware/  ← Auth, error handling, upload, rate limiting
    ├── models/      ← Mongoose schemas
    ├── routes/      ← Express routers
    ├── services/    ← Email, Cloudinary, matching, notifications
    ├── sockets/     ← Socket.IO event handlers
    ├── utils/       ← Helpers (tokens, pagination, response)
    └── server.js    ← Entry point
```

## Quick Start

### 1. Clone & install

```bash
# Install frontend deps
cd client && npm install

# Install backend deps
cd ../server && npm install
```

### 2. Configure environment

```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secrets, email & Cloudinary credentials
```

### 3. Run

```bash
# Terminal 1 — backend (port 5000)
cd server && npm run dev

# Terminal 2 — frontend (port 5173)
cd client && npm run dev
```

## API Endpoints

### Auth  `/api/auth`
| Method | Path | Description |
|--------|------|-------------|
| POST | `/register` | Register new user |
| POST | `/login` | Login |
| POST | `/logout` | Logout (clears cookies) |
| POST | `/refresh` | Refresh access token |
| POST | `/forgot-password` | Send reset email |
| PUT | `/reset-password/:token` | Reset password |
| GET | `/verify-email/:token` | Verify email address |
| GET | `/me` | Get current user |

### Users  `/api/users`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/search` | Search users (q, category, level) |
| GET | `/matches` | Get smart-matched users |
| GET | `/leaderboard` | Top users by XP / swaps / reputation |
| GET | `/profile/:id` | Get user profile |
| PUT | `/update` | Update profile |
| PUT | `/avatar` | Upload avatar |
| PUT | `/cover` | Upload cover image |
| POST | `/:id/follow` | Follow / unfollow user |
| DELETE | `/me` | Deactivate account |

### Swap Requests  `/api/requests`
| Method | Path | Description |
|--------|------|-------------|
| POST | `/` | Create swap request |
| GET | `/` | Get requests (incoming/sent) |
| GET | `/:id` | Get single request |
| PUT | `/:id` | Accept / decline / cancel |
| PUT | `/:id/complete` | Mark as completed |

### Sessions  `/api/sessions`
| Method | Path | Description |
|--------|------|-------------|
| POST | `/` | Schedule session |
| GET | `/` | Get all sessions |
| GET | `/:id` | Get single session |
| PUT | `/:id` | Update session |
| DELETE | `/:id` | Cancel session |

### Reviews  `/api/reviews`
| Method | Path | Description |
|--------|------|-------------|
| POST | `/` | Submit review |
| GET | `/user/:userId` | Get user's reviews |
| GET | `/stats/:userId` | Get rating stats |

### Messages  `/api/messages`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/conversations` | Get all conversations |
| POST | `/conversations` | Start / get conversation |
| GET | `/conversations/:id/messages` | Get messages |
| POST | `/conversations/:id/messages` | Send message |
| DELETE | `/messages/:id` | Delete message |

### Notifications  `/api/notifications`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Get notifications |
| GET | `/unread-count` | Get unread count |
| PUT | `/read-all` | Mark all as read |
| PUT | `/:id/read` | Mark one as read |
| DELETE | `/:id` | Delete notification |

### Community  `/api/community`
| Method | Path | Description |
|--------|------|-------------|
| POST | `/posts` | Create post |
| GET | `/posts` | Get feed |
| GET | `/posts/:id` | Get post |
| PUT | `/posts/:id/like` | Like / unlike |
| POST | `/posts/:id/comments` | Add comment |
| DELETE | `/posts/:id` | Delete post |
| GET | `/groups` | Browse groups |
| POST | `/groups` | Create group |
| POST | `/groups/:id/join` | Join / leave group |

### Admin  `/api/admin`  *(admin role required)*
| Method | Path | Description |
|--------|------|-------------|
| GET | `/stats` | Platform analytics |
| GET | `/users` | All users |
| PUT | `/users/:id/ban` | Ban user |
| PUT | `/users/:id/unban` | Unban user |
| PUT | `/users/:id/role` | Change role |
| GET | `/reports` | User reports |
| PUT | `/reports/:id` | Resolve report |
| DELETE | `/posts/:id` | Remove post |

## Socket.IO Events

### Client → Server
| Event | Payload | Description |
|-------|---------|-------------|
| `conversation:join` | `{ conversationId }` | Join a chat room |
| `message:send` | `{ conversationId, text }` | Send a message |
| `typing:start` | `{ conversationId }` | Start typing indicator |
| `typing:stop` | `{ conversationId }` | Stop typing indicator |
| `message:read` | `{ conversationId }` | Mark messages as read |

### Server → Client
| Event | Payload | Description |
|-------|---------|-------------|
| `message:new` | `{ message }` | New message received |
| `typing:update` | `{ userId, isTyping }` | Typing indicator |
| `message:read` | `{ conversationId, readBy }` | Read receipt |
| `user:online` | `{ userId, isOnline }` | Online status change |
| `conversation:update` | `{ conversationId, lastMessage }` | Conversation updated |

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `NODE_ENV` | `development` or `production` |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_ACCESS_SECRET` | Secret for access tokens (use 64+ char random string) |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens (use 64+ char random string) |
| `EMAIL_HOST` | SMTP host (e.g. smtp.gmail.com) |
| `EMAIL_PORT` | SMTP port (587 for TLS) |
| `EMAIL_USER` | SMTP username / email address |
| `EMAIL_PASS` | SMTP password / Gmail App Password |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `CLIENT_URL` | Frontend URL for CORS & email links |

## Deployment

### Backend → Render / Railway
1. Push `server/` folder to a GitHub repo
2. Create a new Web Service on Render
3. Set build command: `npm install`
4. Set start command: `npm start`
5. Add all environment variables
6. Deploy!

### Frontend → Vercel / Netlify
1. Set `VITE_API_URL=https://your-backend.onrender.com` in client `.env`
2. Deploy `client/` folder
3. Done!

## Security Features
- Helmet.js (HTTP security headers)
- CORS with whitelist
- JWT access (15m) + refresh (7d) token rotation
- HTTP-only cookies for token storage
- bcrypt password hashing (12 rounds)
- Rate limiting (auth: 10/15m, API: 200/15m)
- Input validation with express-validator
- MongoDB injection prevention via Mongoose
- Graceful shutdown on SIGTERM/SIGINT
