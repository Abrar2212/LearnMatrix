import { over, Client, Subscription } from 'stompjs';
import SockJS from 'sockjs-client';
import { config } from '../config/config';

export interface ChatMessage {
    sender: string;
    recipient: string;
    content: string;
    type: 'CHAT' | 'JOIN' | 'LEAVE' | 'IMAGE';
    timestamp?: string;
}

type MessageListener = (msg: ChatMessage) => void;
type NotificationHandler = (notification: any) => void;

/**
 * One shared STOMP connection for the whole app.
 * connect() is safe to call from every component (and twice under React StrictMode):
 * while a connection is open or still opening, later calls reuse it.
 */
class SocketService {
    private client: Client | null = null;
    private connected = false;
    private username: string | null = null;
    private token: string | null = null;
    private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    private messageListeners = new Set<MessageListener>();
    // handler -> its STOMP subscription (null until the socket is connected)
    private notificationHandlers = new Map<NotificationHandler, Subscription | null>();

    connect(username: string, token: string) {
        if (this.client && this.username === username) {
            return; // already connected or connecting for this user
        }
        this.disconnect(); // a different user: drop the old connection first
        this.username = username;
        this.token = token;
        this.open();
    }

    private open() {
        const client = over(new SockJS(`${config.backendBaseUrl}/ws`));
        client.debug = () => { };
        this.client = client;

        client.connect({ Authorization: `Bearer ${this.token}` }, () => {
            // Subscribe on *this* client: a newer one may have replaced it while it was connecting
            if (this.client !== client) return;
            this.connected = true;

            // Must be /user/queue/...: the backend uses convertAndSendToUser, which Spring routes
            // to the logged-in session's queue. /user/<name>/queue/... resolves to a different queue.
            client.subscribe('/user/queue/messages', (payload) => {
                const message: ChatMessage = JSON.parse(payload.body);
                this.messageListeners.forEach(listener => listener(message));
            });
            this.notificationHandlers.forEach((_, handler) => this.subscribeNotifications(client, handler));
        }, () => {
            if (this.client !== client) return; // closed on purpose or already replaced
            this.client = null;
            this.connected = false;
            this.reconnectTimer = setTimeout(() => {
                this.reconnectTimer = null;
                if (this.username && this.token && !this.client) this.open();
            }, 5000);
        });
    }

    private subscribeNotifications(client: Client, handler: NotificationHandler) {
        const subscription = client.subscribe('/user/queue/notifications', (payload) => {
            handler(JSON.parse(payload.body));
        });
        this.notificationHandlers.set(handler, subscription);
    }

    /** Listen for incoming chat messages. Returns a function that removes the listener (call it on unmount). */
    addMessageListener(listener: MessageListener): () => void {
        this.messageListeners.add(listener);
        return () => {
            this.messageListeners.delete(listener);
        };
    }

    /** Listen for friend notifications. Returns a function that unsubscribes (call it on unmount). */
    subscribeToNotifications(_username: string, handler: NotificationHandler): () => void {
        this.notificationHandlers.set(handler, null);
        if (this.client && this.connected) {
            this.subscribeNotifications(this.client, handler);
        }
        return () => {
            const subscription = this.notificationHandlers.get(handler);
            this.notificationHandlers.delete(handler);
            if (subscription && this.connected) subscription.unsubscribe();
        };
    }

    sendMessage(message: ChatMessage) {
        if (this.client && this.connected) {
            this.client.send('/app/chat.sendMessage', {}, JSON.stringify(message));
        } else {
            console.error('Cannot send message: chat is not connected yet');
        }
    }

    /** Close the connection and stop reconnecting (sign-out). */
    disconnect() {
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
        const client = this.client;
        this.client = null;
        this.connected = false;
        this.username = null;
        this.token = null;
        if (!client) return;
        // STOMP DISCONNECT can only be sent on an open socket; one that is still opening is just closed
        if (client.connected) {
            client.disconnect(() => { });
        } else {
            client.ws.close();
        }
    }

    isConnected() {
        return this.connected;
    }
}

export const socketService = new SocketService();
