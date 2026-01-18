import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import './Chat.css';

const socket = io('http://localhost:5000');

const Chat = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (user) {
      socket.emit('join-chat', {
        userId: user.id,
        username: user.username,
        role: user.role
      });
    }

    socket.on('new-message', (data) => {
      setMessages(prev => [...prev, data]);
    });

    socket.on('user-joined', (data) => {
      setMessages(prev => [...prev, {
        system: true,
        message: `${data.username} (${data.role}) joined the chat`
      }]);
    });

    return () => {
      socket.off('new-message');
      socket.off('user-joined');
    };
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (message.trim() && user) {
      socket.emit('send-message', {
        userId: user.id,
        username: user.username,
        role: user.role,
        message: message.trim()
      });
      setMessage('');
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin': return '#dc3545';
      case 'builder': return '#28a745';
      case 'buyer': return '#007bff';
      default: return '#6c757d';
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h3>Live Group Chat</h3>
        <span className="chat-status">Connected</span>
      </div>
      <div className="chat-messages">
        {messages.map((msg, index) => (
          <div key={index} className={`chat-message ${msg.system ? 'system' : ''}`}>
            {!msg.system && (
              <div className="message-header">
                <span
                  className="role-badge"
                  style={{ backgroundColor: getRoleBadgeColor(msg.role) }}
                >
                  {msg.role}
                </span>
                <strong>{msg.username}</strong>
                {msg.timestamp && (
                  <span className="message-time">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </span>
                )}
              </div>
            )}
            <div className="message-content">{msg.message}</div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={sendMessage} className="chat-form">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message..."
          className="chat-input"
        />
        <button type="submit" className="btn btn-primary">Send</button>
      </form>
    </div>
  );
};

export default Chat;
