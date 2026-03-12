const { io } = require('socket.io-client');

const socket = io('http://localhost:3000', {
  transports: ['websocket'],
});

const conversationId = '686e1947b14d816d09f1b00e';

socket.on('connect', () => {
  console.log('✅ Connected to Socket.IO server');

  socket.emit('joinConversation', { convId: conversationId });
  console.log(`🚪 Joined room: ${conversationId}`);
});

socket.on('disconnect', () => {
  console.log('❌ Disconnected from server');
});

socket.on('connect_error', (err) => {
  console.error('⚠️ Connect error:', err.message);
});

socket.on('newMessage', (msg) => {
  console.log('📩 New Message:', msg);
});
