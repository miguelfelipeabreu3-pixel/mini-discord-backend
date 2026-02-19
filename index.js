const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());

let users = [];
let messages = [];

io.on('connection', (socket) => {
  console.log(`Usuário conectado: ${socket.id}`);

  socket.on('join', (user) => {
    users.push({ ...user, id: socket.id });
    io.emit('updateUsers', users);
    io.emit('loadMessages', messages);
  });

  socket.on('sendPublicMessage', (msg) => {
    messages.push(msg);
    io.emit('receivePublicMessage', msg);
  });

  socket.on('sendPrivateMessage', ({ recipientId, message }) => {
    io.to(recipientId).emit('receivePrivateMessage', message);
  });

  socket.on('disconnect', () => {
    users = users.filter(u => u.id !== socket.id);
    io.emit('updateUsers', users);
    console.log(`Usuário desconectado: ${socket.id}`);
  });
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Backend rodando na porta ${PORT}`);
});
