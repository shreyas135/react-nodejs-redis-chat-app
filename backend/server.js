const express = require('express');
const cors = require('cors');
const { createClient } = require('redis');
const { Server } = require('socket.io');
const http = require('http');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Create Redis clients
const publisher = createClient({
  url: 'redis://localhost:6379'
});

const subscriber = createClient({
  url: 'redis://localhost:6379'
});

// Connect to Redis
async function connectRedis() {
  try {
    await publisher.connect();
    await subscriber.connect();
    console.log('✅ Connected to Redis');
    
    // Subscribe to chat channel
    await subscriber.subscribe('chat-room', (message) => {
      const data = JSON.parse(message);
      console.log('📨 Redis received:', data);
      
      // Broadcast to all connected Socket.IO clients
      io.emit('message', data);
    });
    
  } catch (error) {
    console.error('❌ Redis connection error:', error);
    process.exit(1);
  }
}

connectRedis();

// Handle Socket.IO connections
io.on('connection', (socket) => {
  console.log('👤 User connected:', socket.id);

  // When user sends a message
  socket.on('send-message', async (data) => {
    console.log('📤 Publishing to Redis:', data);
    
    try {
      // Publish to Redis (all servers will receive this)
      await publisher.publish('chat-room', JSON.stringify(data));
      
      // Also store in Redis list for history
      await publisher.lPush('chat-history', JSON.stringify(data));
      await publisher.lTrim('chat-history', 0, 99); // Keep last 100 messages
    } catch (error) {
      console.error('Error publishing message:', error);
    }
  });

  // When user joins, send chat history
  socket.on('get-history', async () => {
    try {
      const history = await publisher.lRange('chat-history', 0, -1);
      const messages = history.reverse().map(msg => JSON.parse(msg));
      socket.emit('history', messages);
      console.log('📜 Sent history to user:', socket.id);
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('👋 User disconnected:', socket.id);
  });
});

// REST API endpoint (alternative to Socket.IO)
app.post('/api/messages', async (req, res) => {
  const message = req.body;
  
  try {
    // Publish to Redis
    await publisher.publish('chat-room', JSON.stringify(message));
    
    // Store in history
    await publisher.lPush('chat-history', JSON.stringify(message));
    await publisher.lTrim('chat-history', 0, 99);
    
    res.json({ success: true, message });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get chat history via REST
app.get('/api/messages', async (req, res) => {
  try {
    const history = await publisher.lRange('chat-history', 0, -1);
    const messages = history.reverse().map(msg => JSON.parse(msg));
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', redis: publisher.isOpen });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});