# Redis Chat Application

A full-stack real-time chat application built with React, Node.js, Express, Socket.IO, and Redis.

## Features

- Real-time messaging using Socket.IO and Redis Pub/Sub
- Message history stored in Redis
- Multiple users can chat simultaneously
- Clean and responsive UI
- Connection status indicator
- Scalable architecture

## Tech Stack

### Frontend
- React 18
- Socket.IO Client
- Modern React Hooks

### Backend
- Node.js
- Express
- Socket.IO Server
- Redis (Pub/Sub & List operations)

## Prerequisites

- Node.js (v14 or higher)
- Redis Server
- npm or yarn

## Installation

### 1. Install Redis

**Windows:**
Download from https://redis.io/download

### 2. Start Redis Server

```bash
redis-server
```

### 3. Setup Backend

```bash
cd backend
npm install
npm start
```

Backend will run on http://localhost:5000

### 4. Setup Frontend

```bash
cd frontend
npm install
npm start
```

Frontend will run on http://localhost:3000

## Usage

1. Open http://localhost:3000 in your browser
2. Enter a username and join the chat
3. Open multiple browser tabs with different usernames
4. Start chatting! Messages will sync in real-time via Redis

## How It Works

1. User sends a message via Socket.IO
2. Backend receives the message and publishes it to a Redis channel
3. All backend instances subscribed to the channel receive the message
4. Backend broadcasts the message to all connected Socket.IO clients
5. Messages are also stored in Redis for chat history

## Redis Commands to Test

Open Redis CLI:
```bash
redis-cli
```

Monitor all Redis operations:
```bash
MONITOR
```

View chat history:
```bash
LRANGE chat-history 0 -1
```

See active pub/sub channels:
```bash
PUBSUB CHANNELS
```

## Architecture

```
Browser (React) <--> Socket.IO <--> Express Server <--> Redis Pub/Sub
                                                    <--> Redis List (History)
```

## License

MIT License

## Author

Shreyas Patel : Created with ❤️ using React, Node.js, and Redis
