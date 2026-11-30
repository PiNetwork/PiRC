const http = require('http');
const path = require('path');
const express = require('express');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

const PORT = Number(process.env.PORT) || 3000;
const buildDir = path.join(__dirname, '../build');

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'pirc-dashboard' });
});

// API Routes
app.get('/api/robots', (req, res) => {
  res.json([
    { id: 'pirc-01', status: 'online', battery: 87, position: [1.2, 0.8] },
    { id: 'pirc-02', status: 'online', battery: 92, position: [-1.5, 2.1] },
  ]);
});

app.get('/api/stats', (req, res) => {
  res.json({
    fps: 58.3,
    latency: 22,
    cpu: 34,
    memory: 2.1,
  });
});

// Serve built React SPA
app.use(express.static(buildDir));
app.get('*', (req, res) => {
  res.sendFile(path.join(buildDir, 'index.html'));
});

// Socket.IO for real-time telemetry (multiplexed on port 3000)
io.on('connection', (socket) => {
  const telemetryInterval = setInterval(() => {
    socket.emit('telemetry', {
      robots: [
        { id: 'pirc-01', pose: [Math.random() * 2 - 1, Math.random() * 2 - 1, 0] },
        { id: 'pirc-02', pose: [Math.random() * 2 - 1, Math.random() * 2 - 1, 0] },
      ],
    });
  }, 500);

  socket.on('disconnect', () => {
    clearInterval(telemetryInterval);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`PiRC Dashboard running on http://0.0.0.0:${PORT}`);
});
