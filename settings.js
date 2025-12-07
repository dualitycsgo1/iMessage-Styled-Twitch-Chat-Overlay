// ============================================
// DOM Elements
// ============================================

const form = document.getElementById('settings-form');
const usernameInput = document.getElementById('username');
const oauthInput = document.getElementById('oauth');
const channelInput = document.getElementById('channel');
const portInput = document.getElementById('port');
const statusDot = document.getElementById('status-dot');
const statusText = document.getElementById('status-text');
const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-btn');
const overlayUrlInput = document.getElementById('overlay-url');
const copyUrlBtn = document.getElementById('copy-url-btn');
const previewBtn = document.getElementById('preview-btn');
const tokenLink = document.getElementById('token-link');

// ============================================
// Load Configuration
// ============================================

async function loadSettings() {
  try {
    const config = await window.electron.getConfig();
    
    usernameInput.value = config.TWITCH_USERNAME || '';
    oauthInput.value = config.TWITCH_OAUTH_TOKEN || '';
    channelInput.value = config.TWITCH_CHANNEL || '';
    portInput.value = config.WS_PORT || '9999';

    // Update server status
    updateServerStatus();
    
    // Get overlay URL
    const url = await window.electron.getOverlayUrl();
    overlayUrlInput.value = url;
  } catch (error) {
    console.error('Failed to load settings:', error);
    showMessage('Failed to load settings', 'error');
  }
}

// ============================================
// Save Configuration
// ============================================

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const config = {
    TWITCH_USERNAME: usernameInput.value.trim(),
    TWITCH_OAUTH_TOKEN: oauthInput.value.trim(),
    TWITCH_CHANNEL: channelInput.value.trim(),
    WS_PORT: portInput.value.trim()
  };

  // Validate OAuth token format
  if (config.TWITCH_OAUTH_TOKEN && !config.TWITCH_OAUTH_TOKEN.startsWith('oauth:')) {
    showMessage('OAuth token must start with "oauth:"', 'error');
    return;
  }

  try {
    const success = await window.electron.saveConfig(config);
    
    if (success) {
      showMessage('✅ Settings saved successfully!', 'success');
    } else {
      showMessage('Failed to save settings', 'error');
    }
  } catch (error) {
    console.error('Failed to save settings:', error);
    showMessage('Failed to save settings', 'error');
  }
});

// ============================================
// Server Controls
// ============================================

startBtn.addEventListener('click', async () => {
  // Validate credentials before starting
  const config = await window.electron.getConfig();
  
  if (!config.TWITCH_USERNAME || !config.TWITCH_OAUTH_TOKEN || !config.TWITCH_CHANNEL) {
    showMessage('⚠️ Please fill in all required fields before starting the server', 'error');
    return;
  }
  
  if (!config.TWITCH_OAUTH_TOKEN.startsWith('oauth:')) {
    showMessage('⚠️ OAuth token must start with "oauth:"', 'error');
    return;
  }
  
  try {
    await window.electron.startServer();
    showMessage('🚀 Server started!', 'success');
    updateServerStatus();
  } catch (error) {
    console.error('Failed to start server:', error);
    showMessage('Failed to start server. Check your settings.', 'error');
  }
});

stopBtn.addEventListener('click', async () => {
  try {
    await window.electron.stopServer();
    showMessage('Server stopped', 'success');
    updateServerStatus();
  } catch (error) {
    console.error('Failed to stop server:', error);
    showMessage('Failed to stop server', 'error');
  }
});

async function updateServerStatus() {
  try {
    const status = await window.electron.getServerStatus();
    
    if (status.running) {
      statusDot.classList.add('active');
      statusText.textContent = 'Server Running';
      startBtn.disabled = true;
      stopBtn.disabled = false;
    } else {
      statusDot.classList.remove('active');
      statusText.textContent = 'Server Stopped';
      startBtn.disabled = false;
      stopBtn.disabled = true;
    }
  } catch (error) {
    console.error('Failed to get server status:', error);
  }
}

// Listen for server status updates
window.electron.onServerStatus((data) => {
  if (data.running) {
    statusDot.classList.add('active');
    statusText.textContent = 'Server Running';
    startBtn.disabled = true;
    stopBtn.disabled = false;
  } else {
    statusDot.classList.remove('active');
    statusText.textContent = 'Server Stopped';
    startBtn.disabled = false;
    stopBtn.disabled = true;
    
    if (data.error) {
      showMessage(`Server error: ${data.error}`, 'error');
    }
  }
});

// ============================================
// Overlay Controls
// ============================================

copyUrlBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(overlayUrlInput.value);
    const originalText = copyUrlBtn.textContent;
    copyUrlBtn.textContent = '✓ Copied!';
    setTimeout(() => {
      copyUrlBtn.textContent = originalText;
    }, 2000);
  } catch (error) {
    console.error('Failed to copy URL:', error);
    showMessage('Failed to copy URL', 'error');
  }
});

previewBtn.addEventListener('click', async () => {
  try {
    await window.electron.openOverlay();
  } catch (error) {
    console.error('Failed to open preview:', error);
    showMessage('Failed to open preview', 'error');
  }
});

tokenLink.addEventListener('click', (e) => {
  e.preventDefault();
  require('electron').shell.openExternal('https://twitchtokengenerator.com');
});

// ============================================
// UI Helpers
// ============================================

function showMessage(text, type = 'success') {
  // Remove existing messages
  const existingMessage = document.querySelector('.message');
  if (existingMessage) {
    existingMessage.remove();
  }

  // Create new message
  const message = document.createElement('div');
  message.className = `message ${type}`;
  message.textContent = text;

  // Insert before form
  form.parentNode.insertBefore(message, form);

  // Auto-remove after 5 seconds
  setTimeout(() => {
    message.remove();
  }, 5000);
}

// ============================================
// Initialize
// ============================================

loadSettings();

// Update server status every 2 seconds
setInterval(updateServerStatus, 2000);
