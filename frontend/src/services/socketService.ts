import { over } from 'stompjs';
import SockJS from 'sockjs-client';

export interface ChatMessage {
    sender: string;
    recipient: string;
    content: string;
    type: 'CHAT' | 'JOIN' | 'LEAVE' | 'IMAGE';
    timestamp?: string;
}

class SocketService {
    private stompClient: any = null;
    private connected = false;
    private subscriptions: Map<string, any> = new Map();
    private messageListeners: ((msg: ChatMessage) => void)[] = [];
    private pendingSubscriptions: (() => void)[] = [];
    private reconnectHandlers: (() => void)[] = [];

    private lastUsername: string | null = null;
    private lastToken: string | null = null;

    connect(username: string, token: string, onMessageReceived?: (msg: ChatMessage) => void) {
        this.lastUsername = username;
        this.lastToken = token;

        if (onMessageReceived) {
            this.messageListeners.push(onMessageReceived);
        }

        if (this.connected) {
            console.log('Already connected to WebSocket');
            return;
        }

        const socket = new SockJS('http://localhost:8080/ws');
        this.stompClient = over(socket);
        this.stompClient.debug = () => { }; // Disable debug logging

        const headers = {
            'Authorization': `Bearer ${token}`
        };

        this.stompClient.connect(headers, () => {
            this.connected = true;
            console.log('✅ Connected to WebSocket successfully');

            // 1. Subscribe to Chat Messages
            const chatSubscription = this.stompClient.subscribe(`/user/${username}/queue/messages`, (payload: any) => {
                const message = JSON.parse(payload.body);
                console.log('📩 Message received via WebSocket:', message);
                this.messageListeners.forEach(listener => listener(message));
            });
            this.subscriptions.set(username, chatSubscription);
            console.log(`📡 Subscribed to /user/${username}/queue/messages`);

            // 2. Process pending subscriptions (one-time)
            this.pendingSubscriptions.forEach(callback => callback());
            this.pendingSubscriptions = [];

            // 3. Execute Reconnect Handlers (persistent subscriptions like notifications)
            this.reconnectHandlers.forEach(handler => handler());

        }, (error: any) => {
            console.error('❌ WebSocket Error:', error);
            this.connected = false;

            // Auto-reconnect after 5 seconds
            console.log('🔄 Attempting to reconnect in 5s...');
            setTimeout(() => {
                if (this.lastUsername && this.lastToken) {
                    this.connect(this.lastUsername, this.lastToken);
                }
            }, 5000);
        });
    }

    sendMessage(message: ChatMessage) {
        if (this.stompClient && this.connected) {
            try {
                this.stompClient.send('/app/chat.sendMessage', {}, JSON.stringify(message));
                console.log('📤 Message sent via WebSocket:', message);
            } catch (err) {
                console.error('❌ Error sending message:', err);
            }
        } else {
            console.error('❌ Cannot send message: Not connected. Connected status:', this.connected);
        }
    }

    subscribeToNotifications(username: string, onNotificationReceived: (notification: any) => void) {
        const subscriptionLogic = () => {
            if (this.stompClient && this.connected) {
                console.log(`📡 Subscribing to notifications for ${username}`);
                // Subscribe to the standard user destination path
                // Spring converts /user/queue/notifications -> /queue/notifications-user[session]
                const subscription = this.stompClient.subscribe(`/user/queue/notifications`, (payload: any) => {
                    const notification = JSON.parse(payload.body);
                    console.log('🔔 Notification received:', notification);
                    onNotificationReceived(notification);
                });
                this.subscriptions.set(`notifications-${username}`, subscription);
            }
        };

        // Add to persistent reconnect handlers
        // Avoid duplicate handlers if called multiple times? 
        // Simple Set check or assumption that component only calls once (mount).
        // For robustness, we could check, but simpler to just push.
        this.reconnectHandlers.push(subscriptionLogic);

        if (this.connected) {
            subscriptionLogic();
        } else {
            console.log('⏳ Socket not connected, queueing notification subscription for', username);
            // We don't need pendingSubscriptions anymore for this, as reconnectHandler covers it.
            // But let's leave pendingSubscriptions for generic use if any.
            // Actually, reconnectHandlers is better.
        }
    }

    disconnect() {
        if (this.stompClient && this.connected) {
            try {
                this.stompClient.disconnect(() => {
                    console.log('Disconnected from WebSocket');
                });
            } catch (err) {
                console.error('Error during disconnect:', err);
            } finally {
                this.connected = false;
                this.subscriptions.clear();
            }
        } else {
            this.connected = false;
        }
    }

    isConnected() {
        return this.connected;
    }
}

export const socketService = new SocketService();
