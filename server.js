// Twitch Chat to WebSocket Relay Server
// Connects to Twitch IRC chat and broadcasts messages to WebSocket clients

require('dotenv').config();
const tmi = require('tmi.js');
const { WebSocketServer } = require('ws');

// ============================================
// Configuration
// ============================================

const {
  TWITCH_USERNAME,
  TWITCH_OAUTH_TOKEN,
  TWITCH_CHANNEL,
  WS_PORT
} = process.env;

// Validate required environment variables
if (!TWITCH_USERNAME || !TWITCH_OAUTH_TOKEN || !TWITCH_CHANNEL) {
  console.error('❌ ERROR: Missing required environment variables!');
  console.error('Please create a .env file with the following variables:');
  console.error('  - TWITCH_USERNAME');
  console.error('  - TWITCH_OAUTH_TOKEN');
  console.error('  - TWITCH_CHANNEL');
  console.error('\nSee .env.example for reference.');
  process.exit(1);
}

const wsPort = Number(WS_PORT) || 8080;

console.log('🚀 Starting Twitch chat → WebSocket relay server...');
console.log(`📺 Twitch channel: #${TWITCH_CHANNEL}`);
console.log(`🔌 WebSocket port: ${wsPort}`);

// ============================================
// WebSocket Server Setup
// ============================================

const wss = new WebSocketServer({ port: wsPort });

wss.on('listening', () => {
  console.log(`✅ WebSocket server listening on port ${wsPort}`);
});

wss.on('connection', (ws, req) => {
  const clientIp = req.socket.remoteAddress;
  console.log(`📱 New WebSocket client connected (${clientIp})`);
  console.log(`   Total clients: ${wss.clients.size}`);

  ws.on('close', () => {
    console.log(`📱 WebSocket client disconnected (${clientIp})`);
    console.log(`   Total clients: ${wss.clients.size}`);
  });

  ws.on('error', (error) => {
    console.error(`⚠️  WebSocket client error:`, error.message);
  });
});

wss.on('error', (error) => {
  console.error('❌ WebSocket server error:', error);
});

/**
 * Broadcasts a JSON payload to all connected WebSocket clients
 * @param {Object} payload - The data to broadcast
 */
function broadcastJson(payload) {
  const data = JSON.stringify(payload);
  let sentCount = 0;

  for (const client of wss.clients) {
    if (client.readyState === 1) { // 1 = OPEN
      try {
        client.send(data);
        sentCount++;
      } catch (error) {
        console.error('⚠️  Failed to send to client:', error.message);
      }
    }
  }

  if (sentCount > 0) {
    console.log(`   → Broadcast to ${sentCount} client(s)`);
  }
}

// ============================================
// Twitch Chat Client Setup (tmi.js)
// ============================================

const client = new tmi.Client({
  options: { 
    debug: false, // Set to true for verbose IRC debugging
    messagesLogLevel: 'info'
  },
  identity: {
    username: TWITCH_USERNAME,
    password: TWITCH_OAUTH_TOKEN
  },
  channels: [TWITCH_CHANNEL]
});

// Connection events
client.on('connected', (address, port) => {
  console.log(`✅ Connected to Twitch IRC at ${address}:${port}`);
  console.log(`   Listening to channel: #${TWITCH_CHANNEL}`);
});

client.on('disconnected', (reason) => {
  console.log(`❌ Disconnected from Twitch IRC: ${reason}`);
});

client.on('reconnect', () => {
  console.log('🔄 Reconnecting to Twitch IRC...');
});

// Chat message handler
client.on('message', (channel, tags, message, self) => {
  // Ignore messages from the bot itself
  if (self) {
    return;
  }

  // Extract sender name (prefer display name)
  const sender = tags['display-name'] || tags['username'] || 'Ukendt';

  // Build payload
  const payload = {
    type: 'chat',
    sender: sender,
    text: message,
    timestamp: Date.now()
  };

  // Log the message
  console.log(`💬 [${sender}]: ${message}`);

  // Broadcast to all WebSocket clients
  broadcastJson(payload);
});

// Error handling
client.on('error', (error) => {
  console.error('❌ Twitch client error:', error);
});

// ============================================
// Start the Twitch Client
// ============================================

client.connect().catch((error) => {
  console.error('❌ Failed to connect to Twitch:', error);
  process.exit(1);
});

// ============================================
// Graceful Shutdown
// ============================================

process.on('SIGINT', () => {
  console.log('\n⏹️  Shutting down gracefully...');
  
  client.disconnect().then(() => {
    console.log('✅ Disconnected from Twitch');
    wss.close(() => {
      console.log('✅ WebSocket server closed');
      process.exit(0);
    });
  });
});
