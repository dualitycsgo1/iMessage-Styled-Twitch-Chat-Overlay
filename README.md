# Twitch Chat iMessage Overlay

A beautiful iMessage-inspired chat overlay for OBS/vMix that displays your Twitch chat messages in real-time.

![Twitch Chat Overlay](https://img.shields.io/badge/Twitch-Chat%20Overlay-9146FF?style=for-the-badge&logo=twitch)

## Features

- 🎨 **iMessage-style design** with iOS-like bubbles
- 💬 **Real-time Twitch chat** integration
- ✨ **Purple gradient highlight** for new messages (10 seconds)
- 🌈 **Auto-hide after 30 seconds** of inactivity
- 🔄 **Smooth animations** - slide in/out, fade effects
- 📱 **Transparent background** for OBS/vMix
- 🎯 **Customizable** - colors, timing, and behavior

## Quick Start

### Prerequisites

- Node.js (v14 or higher)
- A Twitch account
- OBS Studio or vMix (for streaming)

### Installation

1. **Download or clone this project**
   ```powershell
   git clone <your-repo-url>
   cd Twitcher
   ```

2. **Install dependencies**
   ```powershell
   npm install
   ```

3. **Configure your settings**
   
   Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```

4. **Edit `.env` file** with your details:
   ```env
   TWITCH_USERNAME=your_twitch_username
   TWITCH_OAUTH_TOKEN=oauth:your_token_here
   TWITCH_CHANNEL=your_channel_name
   WS_PORT=9999
   ```

   **How to get your OAuth token:**
   - Visit [https://twitchtokengenerator.com](https://twitchtokengenerator.com)
   - Select the `chat:read` scope
   - Click "Generate Token!"
   - Copy the ACCESS TOKEN and add `oauth:` prefix

5. **Start the server**
   ```powershell
   npm start
   ```

   You should see:
   ```
   🚀 Starting Twitch chat → WebSocket relay server...
   📺 Twitch channel: #your_channel
   🔌 WebSocket port: 9999
   ✅ WebSocket server listening on port 9999
   ✅ Connected to Twitch IRC
   ```

### Add to OBS/vMix

#### OBS Studio

1. Add a **Browser Source**
2. Set the URL to the full file path:
   ```
   file:///C:/Users/YourUsername/Desktop/Twitcher/imessage-overlay.html
   ```
3. Set Width: `1920`, Height: `1080`
4. Check **"Shutdown source when not visible"** (optional, for performance)
5. Click **OK**

#### vMix

1. Add Input → **Web Browser**
2. Enter the file path URL (same as above)
3. Set resolution to `1920x1080`

### Test in Browser

Simply open `imessage-overlay.html` in your web browser to preview the overlay with your live Twitch chat.

## Configuration

### Environment Variables (`.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `TWITCH_USERNAME` | Your Twitch username (lowercase) | `esportligaentv1` |
| `TWITCH_OAUTH_TOKEN` | OAuth token from TwitchTokenGenerator | `oauth:abc123...` |
| `TWITCH_CHANNEL` | Channel to monitor (without #) | `esportligaentv1` |
| `WS_PORT` | WebSocket server port | `9999` |

### Customization

#### Change "Me" Names

Edit `imessage-overlay.js`:
```javascript
const MY_NAME = "YourChannelName";
const TREAT_AS_ME = [MY_NAME, "Nightbot", "StreamElements"]; // Add your bots
```

Messages from these users will appear as blue bubbles on the right.

#### Adjust Timings

In `imessage-overlay.js`:
```javascript
const INACTIVITY_TIMEOUT = 30000; // 30 seconds before hiding (line 22)
```

In `imessage-overlay.js` (highlight duration):
```javascript
}, 10000); // 10 seconds (around line 140)
```

#### Change Colors

Edit CSS variables in `imessage-overlay.css`:
```css
:root {
  --bubble-me: #0b93ff;           /* Your messages (blue) */
  --bubble-other: #e5e5ea;        /* Other messages (gray) */
  --chat-bg: rgba(20, 20, 20, 0.75); /* Chat window background */
  --border-radius-big: 18px;
  --border-radius-small: 4px;
}
```

#### Change Highlight Color

In `imessage-overlay.css`:
```css
.bubble.highlight {
  background: linear-gradient(135deg, #9146FF 0%, #772CE8 50%, #9146FF 100%) !important;
  color: #ffffff !important;
}
```

## File Structure

```
Twitcher/
├── server.js                  # Backend WebSocket relay server
├── imessage-overlay.html      # Overlay HTML
├── imessage-overlay.css       # Overlay styles
├── imessage-overlay.js        # Overlay logic
├── package.json               # Node.js dependencies
├── .env                       # Your configuration (create this)
├── .env.example              # Configuration template
└── README.md                 # This file
```

## Troubleshooting

### Server won't start
- Make sure you've created `.env` file (copy from `.env.example`)
- Check that your OAuth token is valid and includes `oauth:` prefix
- Ensure the port isn't already in use

### No messages appearing
- Check that the server is running (`npm start`)
- Verify WebSocket port matches in both server and overlay
- Open browser console (F12) to check for connection errors
- Make sure your Twitch channel is correct (no # symbol in .env)

### Overlay not transparent in OBS
- Use `file:///` URL format (not `http://`)
- Body background is already transparent in the CSS

### Messages from bot appear as "other"
- Add bot names to `TREAT_AS_ME` array in `imessage-overlay.js`
- Names are case-insensitive

## Port Configuration

To change the WebSocket port:

1. Edit `.env` file:
   ```env
   WS_PORT=9999  # Change to your desired port
   ```

2. The overlay will automatically connect to the port specified in `.env`

## License

MIT License - Feel free to use and modify for your streams!

## Credits

Built with:
- [tmi.js](https://github.com/tmijs/tmi.js) - Twitch chat client
- [ws](https://github.com/websockets/ws) - WebSocket server
- Inspired by iOS iMessage design

---

**Happy Streaming! 🎮📺**
