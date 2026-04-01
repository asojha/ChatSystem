// Configuration
const CONFIG = {
    API_URL: 'http://localhost:3000/api/v1',
    WS_URL: 'ws://localhost:3000/ws/chat',
};

// State
const state = {
    socket: null,
    sessionId: null,
    socketId: null,
    userId: localStorage.getItem('userId') || 'user-' + Math.random().toString(36).substring(2, 8),
    username: localStorage.getItem('username') || '',
    currentRoomId: null,
    rooms: [],
    messages: new Map(),
    typingUsers: new Map(),
};

// DOM Elements
const elements = {
    // Sidebar
    usernameInput: document.getElementById('usernameInput'),
    userAvatar: document.getElementById('userAvatar'),
    roomList: document.getElementById('roomList'),
    newRoomBtn: document.getElementById('newRoomBtn'),
    connectionStatus: document.getElementById('connectionStatus'),

    // Chat Area
    chatHeader: document.getElementById('chatHeader'),
    currentRoomName: document.getElementById('currentRoomName'),
    currentRoomMembers: document.getElementById('currentRoomMembers'),
    leaveRoomBtn: document.getElementById('leaveRoomBtn'),
    messagesContainer: document.getElementById('messagesContainer'),
    noRoomMessage: document.getElementById('noRoomMessage'),
    messagesList: document.getElementById('messagesList'),
    typingIndicator: document.getElementById('typingIndicator'),
    messageInputContainer: document.getElementById('messageInputContainer'),
    messageInput: document.getElementById('messageInput'),
    sendBtn: document.getElementById('sendBtn'),

    // Modal
    newRoomModal: document.getElementById('newRoomModal'),
    roomNameInput: document.getElementById('roomNameInput'),
    roomTypeSelect: document.getElementById('roomTypeSelect'),
    createRoomBtn: document.getElementById('createRoomBtn'),
    cancelRoomBtn: document.getElementById('cancelRoomBtn'),
    closeModalBtn: document.getElementById('closeModalBtn'),
};

// Initialize
function init() {
    // Set username if exists
    if (state.username) {
        elements.usernameInput.value = state.username;
        elements.userAvatar.textContent = state.username.charAt(0).toUpperCase();
    }

    // Connect to WebSocket
    connectWebSocket();

    // Load rooms
    loadRooms();

    // Event listeners
    setupEventListeners();
}

// WebSocket Connection
function connectWebSocket() {
    // Pass userId in the WebSocket URL so server knows who we are
    const wsUrl = `${CONFIG.WS_URL}?userId=${encodeURIComponent(state.userId)}`;
    state.socket = new WebSocket(wsUrl);

    state.socket.onopen = () => {
        console.log('WebSocket connected');
        updateConnectionStatus(true);
    };

    state.socket.onclose = () => {
        console.log('WebSocket disconnected');
        updateConnectionStatus(false);
        // Reconnect after 3 seconds
        setTimeout(connectWebSocket, 3000);
    };

    state.socket.onerror = (error) => {
        console.error('WebSocket error:', error);
    };

    state.socket.onmessage = (event) => {
        const message = JSON.parse(event.data);
        handleWebSocketMessage(message);
    };
}

function handleWebSocketMessage(message) {
    const { type, payload } = message;

    switch (type) {
        case 'connected':
            state.sessionId = payload.sessionId;
            state.socketId = payload.socketId;
            console.log('Session established:', state.sessionId);
            break;

        case 'message.new':
            handleNewMessage(payload);
            break;

        case 'user.typing':
            handleTypingIndicator(payload);
            break;

        case 'user.online':
            console.log('User online:', payload.userId);
            break;

        case 'user.offline':
            console.log('User offline:', payload.userId);
            break;

        case 'pong':
            // Connection alive
            break;

        case 'error':
            console.error('Server error:', payload);
            alert(`Error: ${payload.message}`);
            break;

        default:
            console.log('Unknown message type:', type);
    }
}

function sendWebSocketMessage(type, payload) {
    if (state.socket && state.socket.readyState === WebSocket.OPEN) {
        const message = {
            type,
            payload,
            timestamp: Date.now(),
        };
        console.log('Sending WebSocket message:', message);
        state.socket.send(JSON.stringify(message));
    } else {
        console.error('WebSocket not connected, cannot send:', type, payload);
    }
}

function updateConnectionStatus(connected) {
    if (connected) {
        elements.connectionStatus.classList.add('connected');
        elements.connectionStatus.querySelector('.status-text').textContent = 'Connected';
    } else {
        elements.connectionStatus.classList.remove('connected');
        elements.connectionStatus.querySelector('.status-text').textContent = 'Disconnected';
    }
}

// API Functions
async function apiRequest(endpoint, options = {}) {
    const url = `${CONFIG.API_URL}${endpoint}`;
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    const response = await fetch(url, { ...defaultOptions, ...options });
    return response.json();
}

async function loadRooms() {
    try {
        const result = await apiRequest(`/rooms?userId=${state.userId}`);
        if (result.success) {
            state.rooms = result.data;
            renderRoomList();
        }
    } catch (error) {
        console.error('Failed to load rooms:', error);
    }
}

async function createRoom(name, type) {
    try {
        const result = await apiRequest('/rooms', {
            method: 'POST',
            body: JSON.stringify({ name, type, userId: state.userId }),
        });

        if (result.success) {
            state.rooms.push(result.data);
            renderRoomList();
            selectRoom(result.data.id);
            closeModal();
        }
    } catch (error) {
        console.error('Failed to create room:', error);
    }
}

async function joinRoom(roomId) {
    try {
        const result = await apiRequest(`/rooms/${roomId}/join`, {
            method: 'POST',
            body: JSON.stringify({ userId: state.userId }),
        });

        if (result.success) {
            const index = state.rooms.findIndex(r => r.id === roomId);
            if (index !== -1) {
                state.rooms[index] = result.data;
            }
        }
    } catch (error) {
        console.error('Failed to join room:', error);
    }
}

async function leaveRoom(roomId) {
    try {
        await apiRequest(`/rooms/${roomId}/leave`, {
            method: 'POST',
            body: JSON.stringify({ userId: state.userId }),
        });

        state.rooms = state.rooms.filter(r => r.id !== roomId);
        renderRoomList();

        if (state.currentRoomId === roomId) {
            state.currentRoomId = null;
            showNoRoomSelected();
        }
    } catch (error) {
        console.error('Failed to leave room:', error);
    }
}

async function loadMessages(roomId) {
    try {
        const result = await apiRequest(`/rooms/${roomId}/messages?limit=50`);
        if (result.success) {
            state.messages.set(roomId, result.data.reverse());
            renderMessages();
        }
    } catch (error) {
        console.error('Failed to load messages:', error);
    }
}

// UI Functions
function renderRoomList() {
    elements.roomList.innerHTML = '';

    state.rooms.forEach(room => {
        const li = document.createElement('li');
        li.className = 'room-item' + (state.currentRoomId === room.id ? ' active' : '');
        li.dataset.roomId = room.id;

        const icon = getRoomIcon(room.type);

        li.innerHTML = `
            <span class="room-icon">${icon}</span>
            <span class="room-name">${escapeHtml(room.name)}</span>
        `;

        li.addEventListener('click', () => selectRoom(room.id));
        elements.roomList.appendChild(li);
    });
}

function getRoomIcon(type) {
    switch (type) {
        case 'direct': return '👤';
        case 'group': return '👥';
        case 'channel': return '📢';
        default: return '#';
    }
}

function selectRoom(roomId) {
    state.currentRoomId = roomId;
    const room = state.rooms.find(r => r.id === roomId);

    if (!room) return;

    // Update UI
    elements.currentRoomName.textContent = room.name;
    elements.currentRoomMembers.textContent = `${room.members.length} members`;
    elements.noRoomMessage.style.display = 'none';
    elements.messagesList.style.display = 'flex';
    elements.messageInputContainer.style.display = 'block';
    elements.leaveRoomBtn.style.display = 'block';

    // Update room list selection
    document.querySelectorAll('.room-item').forEach(item => {
        item.classList.toggle('active', item.dataset.roomId === roomId);
    });

    // Load messages
    loadMessages(roomId);

    // Focus input
    elements.messageInput.focus();
}

function showNoRoomSelected() {
    elements.currentRoomName.textContent = 'Select a room';
    elements.currentRoomMembers.textContent = '';
    elements.noRoomMessage.style.display = 'flex';
    elements.messagesList.style.display = 'none';
    elements.messageInputContainer.style.display = 'none';
    elements.leaveRoomBtn.style.display = 'none';
}

function renderMessages() {
    const messages = state.messages.get(state.currentRoomId) || [];
    elements.messagesList.innerHTML = '';

    messages.forEach(message => {
        const messageEl = createMessageElement(message);
        elements.messagesList.appendChild(messageEl);
    });

    // Scroll to bottom
    elements.messagesContainer.scrollTop = elements.messagesContainer.scrollHeight;
}

function createMessageElement(message) {
    const div = document.createElement('div');
    const isOwn = message.senderId === state.userId;
    div.className = 'message' + (isOwn ? ' own' : '');
    div.dataset.messageId = message.id;

    const senderInitial = message.senderId.charAt(0).toUpperCase();
    const time = formatTime(new Date(message.createdAt));

    div.innerHTML = `
        <div class="message-avatar">${senderInitial}</div>
        <div class="message-content">
            <div class="message-header">
                <span class="message-author">${escapeHtml(message.senderId)}</span>
                <span class="message-time">${time}</span>
            </div>
            <div class="message-text">${escapeHtml(message.content)}</div>
            <div class="message-status">${message.status}</div>
        </div>
    `;

    return div;
}

function handleNewMessage(message) {
    if (message.roomId !== state.currentRoomId) {
        // Show notification for other rooms
        return;
    }

    const messages = state.messages.get(message.roomId) || [];
    messages.push(message);
    state.messages.set(message.roomId, messages);

    const messageEl = createMessageElement(message);
    elements.messagesList.appendChild(messageEl);

    // Scroll to bottom
    elements.messagesContainer.scrollTop = elements.messagesContainer.scrollHeight;
}

function handleTypingIndicator(payload) {
    if (payload.roomId !== state.currentRoomId) return;
    if (payload.userId === state.userId) return;

    state.typingUsers.set(payload.userId, Date.now());
    updateTypingIndicator();

    // Clear typing indicator after 3 seconds
    setTimeout(() => {
        state.typingUsers.delete(payload.userId);
        updateTypingIndicator();
    }, 3000);
}

function updateTypingIndicator() {
    const typingUsers = Array.from(state.typingUsers.keys());

    if (typingUsers.length === 0) {
        elements.typingIndicator.style.display = 'none';
    } else {
        elements.typingIndicator.style.display = 'block';
        elements.typingIndicator.innerHTML = `<span>${typingUsers.join(', ')}</span> is typing...`;
    }
}

function sendMessage() {
    const content = elements.messageInput.value.trim();
    if (!content || !state.currentRoomId) return;

    sendWebSocketMessage('message.send', {
        roomId: state.currentRoomId,
        content,
    });

    elements.messageInput.value = '';
}

// Modal Functions
function openModal() {
    elements.newRoomModal.style.display = 'flex';
    elements.roomNameInput.value = '';
    elements.roomNameInput.focus();
}

function closeModal() {
    elements.newRoomModal.style.display = 'none';
}

// Event Listeners
function setupEventListeners() {
    // Username
    elements.usernameInput.addEventListener('change', (e) => {
        state.username = e.target.value.trim();
        localStorage.setItem('username', state.username);
        if (state.username) {
            elements.userAvatar.textContent = state.username.charAt(0).toUpperCase();
        }
    });

    // Send message
    elements.sendBtn.addEventListener('click', sendMessage);
    elements.messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Typing indicator
    let typingTimeout;
    elements.messageInput.addEventListener('input', () => {
        if (!state.currentRoomId) return;

        clearTimeout(typingTimeout);
        sendWebSocketMessage('message.typing', {
            roomId: state.currentRoomId,
        });

        typingTimeout = setTimeout(() => {
            // Stop typing
        }, 2000);
    });

    // Room actions
    elements.newRoomBtn.addEventListener('click', openModal);
    elements.leaveRoomBtn.addEventListener('click', () => {
        if (state.currentRoomId) {
            leaveRoom(state.currentRoomId);
        }
    });

    // Modal
    elements.createRoomBtn.addEventListener('click', () => {
        const name = elements.roomNameInput.value.trim();
        const type = elements.roomTypeSelect.value;
        if (name) {
            createRoom(name, type);
        }
    });

    elements.cancelRoomBtn.addEventListener('click', closeModal);
    elements.closeModalBtn.addEventListener('click', closeModal);

    elements.newRoomModal.addEventListener('click', (e) => {
        if (e.target === elements.newRoomModal) {
            closeModal();
        }
    });

    elements.roomNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const name = elements.roomNameInput.value.trim();
            const type = elements.roomTypeSelect.value;
            if (name) {
                createRoom(name, type);
            }
        }
    });

    // Keep connection alive
    setInterval(() => {
        sendWebSocketMessage('ping', {});
    }, 30000);
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatTime(date) {
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    return date.toLocaleDateString([], { month: 'short', day: 'numeric' }) +
        ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function showNotification(message, type = 'info') {
    console.log(`[${type}] ${message}`);
    // TODO: Implement toast notifications
}

// Start the app
init();
