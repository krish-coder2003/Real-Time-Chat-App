# 💬 Real-Time Multi-Room Chat Application

A secure, full-stack real-time chat application featuring persistent multi-room channels, direct messaging, typing indicators, read receipts, and pagination. Built with a Node.js/Express and MongoDB backend, and a React (Vite) frontend using Socket.io for instantaneous communication.

---

## 🚀 Key Features

*   **Real-Time Messaging**: Built on Socket.io for sub-second message delivery.
*   **Security & Protection**:
    *   **Secure Authentication**: JWT-based session management stored in secure, `httpOnly` cookies.
    *   **Token Revocation**: A `tokenVersion` check mechanism on the database level triggers verification upon every request/socket connection, enabling secure instant logout.
    *   **Auth Rate Limiting**: IP-based rate limiting on authentication routes via `express-rate-limit` (10 requests per 15 minutes).
    *   **Socket Throttling**: Message rate limiting (500ms debounce) at the socket server level to prevent spamming.
    *   **Password Validation**: Strict password strength rules on signup (min 8 characters, requiring uppercase, lowercase, numbers, and special characters).
*   **Channels & Direct Messages**:
    *   **Public Rooms**: General and Random chat rooms.
    *   **Private Direct Messages (DMs)**: Dynamically generated direct message spaces between individual registered users.
*   **Rich Chat UX**:
    *   **Live User Status**: Real-time indicator showing which users are currently online or offline.
    *   **Typing Indicators**: Active "X is typing..." notification shown in real time with client-side debouncing.
    *   **Read Receipts**: Displays double checkmarks (`✓✓`) when messages are read by other room/DM participants, or single checkmarks (`✓`) when sent.
    *   **Cursors-Based Message Pagination**: Automatically loads the newest 20 messages, with a "Load Older Messages" button that requests older history using the oldest message's Mongo `_id` as a cursor.

---

## 🛠️ Tech Stack

### Backend
*   **Node.js** & **Express**: Web server framework.
*   **MongoDB** & **Mongoose**: NoSQL database for database persistence and schema definition.
*   **Socket.io**: Real-time bidirectional event-based communication.
*   **jsonwebtoken** & **cookie-parser**: Secure cookie-based authentication.
*   **bcryptjs**: Password hashing and verification.
*   **express-rate-limit**: API rate limiting protection.

### Frontend
*   **React** (Vite): Component-driven user interface.
*   **React Router DOM**: Client-side routing.
*   **Socket.io Client**: WebSocket event client.
*   **Axios**: HTTP client configuration with response interceptors that automatically handle unauthorized sessions (401 redirects).
*   **Vanilla CSS**: Clean, modern component-scoped styles.

---

## 📂 Project Structure

```text
chat-app/
├── backend/
│   ├── middleware/
│   │   └── auth.js            # JWT verification & token version validation middleware
│   ├── models/
│   │   ├── Message.js         # Mongoose schema for messages (sender, room, text, readBy)
│   │   └── User.js            # Mongoose schema for users (name, email, password, tokenVersion)
│   ├── routes/
│   │   ├── auth.js            # Auth routes: register, login, logout (includes rate limiter)
│   │   ├── messages.js        # Chat history retrieval with cursor pagination
│   │   └── users.js           # Directory of users for DMs (excluding current user)
│   ├── .env                   # Backend environment configuration
│   ├── server.js              # HTTP server & Socket.io server logic (authentication, events)
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js       # Axios client with interceptor for 401 redirects
    │   ├── components/
    │   │   ├── ChatBox.jsx    # Main chat container logic and state
    │   │   ├── Login.jsx      # Login page and auth management
    │   │   ├── Register.jsx   # Registration page
    │   │   ├── Sidebar.jsx    # User sidebar with channel and DM list + online status
    │   │   └── Message.jsx    # Render bubble, timestamps, and read receipt checkmarks
    │   ├── hooks/
    │   │   └── useSocket.js   # Custom hook for Socket.io connection and event handlers
    │   ├── App.jsx            # Application router
    │   ├── main.jsx           # App entry point
    │   └── index.css          # Core styles
    ├── .env                   # Frontend environment configuration
    └── package.json
```

---

## 🔌 API Documentation

All API requests are sent with credentials (`withCredentials: true`) to ensure JWT cookie transmission.

| Endpoint | Method | Middleware | Description |
| :--- | :--- | :--- | :--- |
| `/register` | `POST` | `authLimiter` | Registers a new user. Performs email validation and password validation. |
| `/login` | `POST` | `authLimiter` | Authenticates a user and sets a secure `token` cookie. Returns `{ name, id }`. |
| `/logout` | `POST` | None | Revokes the JWT by incrementing `tokenVersion` in the DB and clears the cookie. |
| `/messages` | `GET` | `auth` | Fetches historical messages. Query params: `room` (required), `limit` (default: 20), `before` (message ID cursor). |
| `/users` | `GET` | `auth` | Fetches list of registered users sorted alphabetically (excluding current user). |

---

## ⚡ Socket.io Events

### Connection Authorization
A connection handshake is intercepted by middleware that checks the incoming HTTP request cookies. It decrypts the JWT and checks its `tokenVersion`. If the user is missing or the token is revoked, the connection is rejected.

### Events Flow

| Event Name | Type | Payload Structure | Description |
| :--- | :--- | :--- | :--- |
| `join-room` | **Listen** | `{ room: String }` | Moves the socket from its previous room into the new room. |
| `send-message` | **Listen** | `{ text: String, room: String }` | Processes message, applies the 500ms rate-limiter, saves to DB, and broadcasts it. |
| `receive-message` | **Emit** | `Message Object` | Sent to all clients in the respective room when a new message is received. |
| `typing` | **Listen** | `{ room: String, isTyping: Boolean }` | Receives individual user typing status. |
| `user-typing` | **Emit** | `{ userId: String, user: String, isTyping: Boolean }` | Broadcasts to room members to display typing updates. |
| `read-messages` | **Listen** | `{ room: String }` | Updates all unread messages in the room, appending current user to `readBy`. |
| `messages-read` | **Emit** | `{ room: String, userId: String }` | Informs room clients that messages were read to update checkmark statuses. |
| `online-users` | **Emit** | `Array<{ id: String, name: String }>` | Broadcasts the list of active users globally to update sidebar green indicators. |
| `error-message` | **Emit** | `{ error: String }` | Sends socket-specific error notifications (e.g. rate-limit alerts). |

---

## ⚙️ Installation & Setup

### Prerequisites
*   [Node.js](https://nodejs.org/) (v16+ recommended)
*   [MongoDB](https://www.mongodb.com/) (Local installation or MongoDB Atlas cluster)

### 1. Environment Configurations

Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/chat-app
JWT_SECRET=your_jwt_signing_secret_here
CLIENT_URL=http://localhost:5173
```

Create a `.env` file in the `frontend/` directory:
```env
VITE_API_URL=http://localhost:5000
```

### 2. Run Backend Server
```bash
cd backend
npm install
# To run in development/production
node server.js
```
The server will start listening on `http://localhost:5000`.

### 3. Run Frontend Client
```bash
cd frontend
npm install
npm run dev
```
The Vite development server will spin up, typically at `http://localhost:5173`. Open this URL in your web browser.

---

## 🔒 Security Summary

1.  **JWT Verification Middleware**: Verifies client session tokens and asserts session validity matching user's `tokenVersion`.
2.  **Rate Limiting**: Protects backend routes against brute force attacks using `express-rate-limit`.
3.  **Cross-Origin Resource Sharing (CORS)**: Restricts api and socket access strictly to the configured `CLIENT_URL` with credentials allowed.
4.  **Socket Throttling**: Limits users to a minimum of 500ms between messages to mitigate spam scripts on socket channels.
5.  **SQL/NoSQL Injection Prevention**: Using Mongoose ODM ensures query criteria are parameterized, eliminating raw injection vectors.

