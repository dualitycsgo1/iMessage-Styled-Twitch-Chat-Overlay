// ============================================
// Configuration
// ============================================

const MY_NAME = "EsportligaenTV1";
const TREAT_AS_ME = [MY_NAME, "Nightbot"]; // Case-insensitive list of names treated as "me"

// ============================================
// State Management
// ============================================

const state = {
  groups: [], // Array of { sender, isMe, bubbles: [{ text, timestamp }] }
  inactivityTimer: null,
  isHidden: false,
  pendingMessage: null // Store message to show after widget appears
};

// ============================================
// Auto-hide/show Widget
// ============================================

const INACTIVITY_TIMEOUT = 30000; // 30 seconds

/**
 * Hide the chat window
 */
function hideWidget() {
  const chatWindow = document.querySelector('.chat-window');
  chatWindow.classList.add('hidden');
  state.isHidden = true;
}

/**
 * Show the chat window
 */
function showWidget() {
  const chatWindow = document.querySelector('.chat-window');
  chatWindow.classList.remove('hidden');
  state.isHidden = false;
}

/**
 * Reset the inactivity timer
 */
function resetInactivityTimer() {
  // Clear existing timer
  if (state.inactivityTimer) {
    clearTimeout(state.inactivityTimer);
  }
  
  // Show widget if it's hidden
  if (state.isHidden) {
    showWidget();
  }
  
  // Set new timer to hide after 30 seconds
  state.inactivityTimer = setTimeout(hideWidget, INACTIVITY_TIMEOUT);
}

// ============================================
// Helper Functions
// ============================================

/**
 * Check if a sender should be treated as "me"
 * @param {string} sender - The sender's name
 * @returns {boolean}
 */
function isMe(sender) {
  const senderLower = sender.toLowerCase();
  return TREAT_AS_ME.some(name => name.toLowerCase() === senderLower);
}

/**
 * Add a new message to the chat
 * @param {string} sender - The sender's name
 * @param {string} text - The message text
 * @param {number} timestamp - Optional timestamp (defaults to now)
 */
function addMessage(sender, text, timestamp = Date.now()) {
  // If widget is hidden, show it first, then add the message
  if (state.isHidden) {
    state.pendingMessage = { sender, text, timestamp };
    showWidget();
    // Wait for widget to slide in before adding message
    setTimeout(() => {
      if (state.pendingMessage) {
        addMessageInternal(state.pendingMessage.sender, state.pendingMessage.text, state.pendingMessage.timestamp, true);
        state.pendingMessage = null;
      }
    }, 800); // Match the transition duration
  } else {
    // Widget is visible, add message with highlight
    addMessageInternal(sender, text, timestamp, true);
  }
  
  // Reset inactivity timer whenever a new message arrives
  resetInactivityTimer();
}

/**
 * Internal function to actually add the message to state and render
 * @param {string} sender 
 * @param {string} text 
 * @param {number} timestamp 
 * @param {boolean} shouldHighlight - Whether to apply highlight effect
 */
function addMessageInternal(sender, text, timestamp, shouldHighlight) {
  const isMeFlag = isMe(sender);
  const lastGroup = state.groups[state.groups.length - 1];

  // Only highlight messages that are NOT from "me"
  const applyHighlight = shouldHighlight && !isMeFlag;
  
  // Remove highlight from all existing messages before adding new one
  if (applyHighlight) {
    state.groups.forEach(group => {
      group.bubbles.forEach(bubble => {
        bubble.highlight = false;
      });
    });
  }

  // Check if we can add to the existing group
  if (lastGroup && lastGroup.sender === sender && lastGroup.isMe === isMeFlag) {
    // Same sender, same type - add to existing group
    lastGroup.bubbles.push({ text, timestamp, highlight: applyHighlight });
  } else {
    // New sender or different type - create new group
    state.groups.push({
      sender,
      isMe: isMeFlag,
      bubbles: [{ text, timestamp, highlight: applyHighlight }]
    });
  }

  render();
  scrollToBottom();
}

/**
 * Render all message groups to the DOM
 */
function render() {
  const messagesContainer = document.getElementById('messages');
  
  // Get existing bubbles to avoid re-rendering them
  const existingBubbles = messagesContainer.querySelectorAll('.bubble');
  const existingCount = existingBubbles.length;
  
  // Count total bubbles we should have
  let totalBubbles = 0;
  state.groups.forEach(group => {
    totalBubbles += group.bubbles.length;
  });
  
  // If we have the same number of bubbles, don't re-render
  if (totalBubbles === existingCount) {
    return;
  }
  
  // Only render if we have new messages
  // Clear and rebuild (could be optimized to only add new ones)
  messagesContainer.innerHTML = '';

  state.groups.forEach(group => {
    // Create message group container
    const groupDiv = document.createElement('div');
    groupDiv.className = `message-group ${group.isMe ? 'me' : 'other'}`;

    // Add sender label for all messages (both "me" and "other")
    const senderLabel = document.createElement('div');
    senderLabel.className = 'sender-label';
    senderLabel.textContent = group.sender;
    groupDiv.appendChild(senderLabel);

    // Add all bubbles in this group
    group.bubbles.forEach((bubble, index) => {
      const bubbleDiv = document.createElement('div');
      bubbleDiv.className = 'bubble';
      
      // Add highlight class if this bubble should be highlighted
      if (bubble.highlight) {
        bubbleDiv.classList.add('highlight');
        
        // After 10 seconds, remove the highlight class (transition will handle smooth fade)
        const fadeTimeout = setTimeout(() => {
          bubbleDiv.classList.remove('highlight');
          bubble.highlight = false;
        }, 10000); // 10 seconds
        
        // Store timeout reference on the bubble element for cleanup if needed
        bubbleDiv._highlightTimeout = fadeTimeout;
      }
      
      bubbleDiv.textContent = bubble.text;
      groupDiv.appendChild(bubbleDiv);
    });

    messagesContainer.appendChild(groupDiv);
  });
}

/**
 * Scroll the chat to the bottom smoothly
 */
function scrollToBottom() {
  const chatScroll = document.getElementById('chat-scroll');
  
  requestAnimationFrame(() => {
    chatScroll.scrollTo({
      top: chatScroll.scrollHeight,
      behavior: 'smooth'
    });
  });
}

// ============================================
// Demo Messages - DISABLED
// ============================================
// Demo mode has been disabled to test live Twitch chat connection

// ============================================
// WebSocket Integration (Live Twitch Chat)
// ============================================

// Connect to your WebSocket server (e.g., the Twitch relay server)
const ws = new WebSocket("ws://localhost:9999");

ws.onopen = () => {
  console.log('Connected to WebSocket server');
};

ws.onmessage = (event) => {
  try {
    const data = JSON.parse(event.data);
    
    // Expected format: { type: "chat", sender: "username", text: "message", timestamp: 1234567890 }
    if (data.type === 'chat') {
      addMessage(data.sender, data.text, data.timestamp);
    }
  } catch (error) {
    console.error('Failed to parse WebSocket message:', error);
  }
};

ws.onerror = (error) => {
  console.error('WebSocket error:', error);
};

ws.onclose = () => {
  console.log('Disconnected from WebSocket server');
};

// ============================================
// Export for External Use (if needed)
// ============================================

// Make addMessage available globally for testing
window.addMessage = addMessage;

// Start the inactivity timer when the page loads
resetInactivityTimer();
