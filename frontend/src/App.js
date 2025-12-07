import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import './App.css';

const socket = io('http://localhost:5000');

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [username, setUsername] = useState('');
  const [isJoined, setIsJoined] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Socket connection events
    socket.on('connect', () => {
      console.log('Connected to server');
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from server');
      setIsConnected(false);
    });

    // Receive messages from Redis (via Socket.IO)
    socket.on('message', (message) => {
      console.log('Received message:', message);
      setMessages(prev => [...prev, message]);
    });

    // Receive chat history
    socket.on('history', (history) => {
      console.log('Received history:', history);
      setMessages(history);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('message');
      socket.off('history');
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleJoin = () => {
    if (username.trim()) {
      setIsJoined(true);
      // Get chat history
      socket.emit('get-history');
      
      // Send join message
      const joinMessage = {
        username: 'System',
        text: `${username} joined the chat`,
        timestamp: new Date().toISOString(),
        isSystem: true
      };
      socket.emit('send-message', joinMessage);
    }
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const message = {
      username,
      text: input,
      timestamp: new Date().toISOString(),
      isSystem: false
    };

    // Send to server (which publishes to Redis)
    socket.emit('send-message', message);
    setInput('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      if (isJoined) {
        handleSend();
      } else {
        handleJoin();
      }
    }
  };

  if (!isJoined) {
    return (
      <div className="login-container">
        <div className="login-box">
          <h1>Redis Chat App</h1>
          <div className="status-badge">
            <span className={`status-dot ${isConnected ? 'connected' : 'disconnected'}`}></span>
            {isConnected ? 'Connected' : 'Disconnected'}
          </div>
          
          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyPress={handleKeyPress}
            className="username-input"
          />
          
          <button onClick={handleJoin} className="join-button">
            Join Chat
          </button>

          <div className="info-box">
            <h3>Tech Stack:</h3>
            <ul>
              <li>Frontend: React + Socket.IO Client</li>
              <li>Backend: Node.js + Express</li>
              <li>Message Broker: Redis Pub/Sub</li>
              <li>Storage: Redis List</li>
              <li>Real-time: WebSocket (Socket.IO)</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>Redis Chat</h2>
        <div className="user-info">
          <span className={`status-dot ${isConnected ? 'connected' : 'disconnected'}`}></span>
          {username}
        </div>
      </div>

      <div className="messages-container">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`message-wrapper ${msg.username === username ? 'own' : 'other'}`}
          >
            <div className={msg.isSystem ? 'message system' : 'message'}>
              {!msg.isSystem && (
                <div className="message-username">{msg.username}</div>
              )}
              <div className="message-text">{msg.text}</div>
              <div className="message-time">
                {new Date(msg.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="input-container">
        <input
          type="text"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          className="message-input"
        />
        <button onClick={handleSend} className="send-button">
          Send
        </button>
      </div>
    </div>
  );
}

export default App;