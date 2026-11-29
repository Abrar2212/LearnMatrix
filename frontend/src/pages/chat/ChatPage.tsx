import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import { socketService, ChatMessage } from '../../services/socketService';
import { chatService } from '../../services/chatService';
import { authService } from '../../services/authService';
import './Chat.css';


const ChatPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const recipientParam = searchParams.get('recipient');

    const [currentUser, setCurrentUser] = useState<any>(null);
    const [recipient, setRecipient] = useState<string | null>(recipientParam);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [conversations, setConversations] = useState<any[]>([]);
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [showDeleteMenu, setShowDeleteMenu] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const recipientRef = useRef<string | null>(recipient);
    const [recipientData, setRecipientData] = useState<any>(null);

    // Keep recipient ref updated
    useEffect(() => {
        recipientRef.current = recipient;
    }, [recipient]);

    // Initialize user and WebSocket connection once on mount
    useEffect(() => {
        const user = authService.getCurrentUser();
        setCurrentUser(user);
        const token = localStorage.getItem('accessToken');

        // Always register the listener: the navbar may already have opened the shared connection
        let removeListener = () => { };
        if (user && token) {
            socketService.connect(user.username, token);
            removeListener = socketService.addMessageListener((msg) => {
                // Use ref to get current recipient value
                const currentRecipient = recipientRef.current;

                // Only add messages for the current conversation
                if ((msg.sender === user.username && msg.recipient === currentRecipient) ||
                    (msg.sender === currentRecipient && msg.recipient === user.username)) {

                    setMessages(prev => {
                        // Simplified duplicate check: only check sender, recipient, and content
                        // Don't compare timestamps as they differ between client and server
                        const isDuplicate = prev.some(m =>
                            m.sender === msg.sender &&
                            m.recipient === msg.recipient &&
                            m.content === msg.content &&
                            m.type === msg.type
                        );

                        if (!isDuplicate) {
                            console.log('[CHAT] Adding new message to chat:', msg);
                            return [...prev, msg];
                        } else {
                            console.log('[CHAT] Duplicate message detected, skipping:', msg);
                        }
                        return prev;
                    });

                    // Refresh conversation list when new message arrives
                    if (user) {
                        fetchConversations(user.username);
                    }
                }
            });
        }

        if (user) {
            fetchConversations(user.username);
        }

        return removeListener;
    }, []); // Only run once on mount

    const fetchConversations = async (username: string) => {
        try {
            const users = await chatService.getChatUsers(username);

            if (recipientParam && !users.find(u => u.username === recipientParam)) {
                try {
                    // Fetch user info to show avatar for new conversation
                    const results = await chatService.searchUsers(recipientParam);
                    const userInfo = results.find(r => r.username === recipientParam);

                    if (userInfo) {
                        users.unshift({
                            username: userInfo.username,
                            fullName: userInfo.fullName,
                            avatar: userInfo.profilePictureUrl
                        });
                    } else {
                        users.unshift({ username: recipientParam });
                    }
                } catch (err) {
                    console.error('Failed to fetch recipient details:', err);
                    users.unshift({ username: recipientParam });
                }
            }

            setConversations(users);
        } catch (err) {
            console.error('Failed to fetch conversations:', err);
        }
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchTerm.trim().length > 1) {
                try {
                    const results = await chatService.searchUsers(searchTerm);
                    setSearchResults(results.map(r => ({
                        username: r.username,
                        avatar: r.profilePictureUrl,
                        fullName: r.fullName
                    })));
                } catch (err) {
                    console.error('Search failed', err);
                }
            } else {
                setSearchResults([]);
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);


    // Fetch recipient data when recipient changes
    useEffect(() => {
        if (recipient && conversations.length > 0) {
            const recipientInfo = conversations.find((c: any) => c.username === recipient);
            setRecipientData(recipientInfo);
        }
    }, [recipient, conversations]);

    // Load chat history when recipient changes
    useEffect(() => {
        if (currentUser && recipient) {
            setMessages([]); // Clear previous messages
            chatService.getChatHistory(currentUser.username, recipient)
                .then(history => {
                    setMessages(history.map(m => ({
                        sender: m.sender,
                        recipient: m.recipient,
                        content: m.content,
                        type: m.type as any,
                        timestamp: m.timestamp
                    })));

                    // Auto-mark messages as read when chat is open
                    // This happens automatically, no need to click
                    chatService.markMessagesAsRead(recipient, currentUser.username)
                        .then(() => {
                            // Refresh conversation list to update unread counts
                            fetchConversations(currentUser.username);

                            // Trigger navbar unread count update immediately
                            window.dispatchEvent(new Event('unreadCountUpdate'));
                        })
                        .catch(err => console.error('Failed to mark messages as read:', err));
                })
                .catch(err => {
                    console.error('Failed to load chat history:', err);
                });
        }
    }, [recipient, currentUser]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);

    const handleDeleteConversation = () => {
        if (!recipient || !currentUser) return;

        // For now, just clear the conversation locally
        // TODO: Add backend API to delete conversation
        setMessages([]);
        setRecipient(null);
        setShowDeleteMenu(false);

        // Refresh conversation list
        fetchConversations(currentUser.username);
    };

    const handleSend = () => {
        if (!input.trim() || !recipient || !currentUser) return;

        const message: ChatMessage = {
            sender: currentUser.username,
            recipient: recipient,
            content: input,
            type: 'CHAT',
            timestamp: new Date().toISOString()
        };

        socketService.sendMessage(message);

        // Optimistically add message to UI immediately for better UX
        setMessages(prev => [...prev, message]);

        // Mark messages as read when sending a reply
        // If you're actively chatting, you've seen the messages
        chatService.markMessagesAsRead(recipient, currentUser.username)
            .then(() => {
                // Refresh conversation list and navbar count
                fetchConversations(currentUser.username);
                window.dispatchEvent(new Event('unreadCountUpdate'));
            })
            .catch(err => console.error('Failed to mark messages as read:', err));

        setInput('');
        setShowEmojiPicker(false);
    };

    const onEmojiClick = (emojiData: EmojiClickData) => {
        setInput(prev => prev + emojiData.emoji);
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0] && recipient && currentUser) {
            try {
                const imageUrl = await chatService.uploadImage(e.target.files[0]);
                const message: ChatMessage = {
                    sender: currentUser.username,
                    recipient: recipient,
                    content: imageUrl,
                    type: 'IMAGE',
                    timestamp: new Date().toISOString()
                };
                socketService.sendMessage(message);
            } catch (err) {
                console.error('Failed to upload image', err);
            }
        }
    };

    // Merge conversations and search results, avoiding duplicates
    // Sort by last message time (most recent first)
    // Filter local conversations by search term
    const localMatches = conversations.filter(c => {
        const matches = !searchTerm.trim() ||
            c.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (c.fullName && c.fullName.toLowerCase().includes(searchTerm.toLowerCase()));
        return matches;
    });

    // Get global results that are NOT in local matches
    const newGlobalMatches = searchResults.filter(s =>
        !conversations.find(c => c.username === s.username)
    );

    console.log('[CHAT DEBUG] Search:', {
        term: searchTerm,
        localMatchesCount: localMatches.length,
        globalResults: searchResults.length,
        newGlobalMatches: newGlobalMatches.length
    });

    const displayConversations = [...localMatches, ...newGlobalMatches]
        .sort((a: any, b: any) => {
            const aTime = a.lastMessageTime ? new Date(a.lastMessageTime).getTime() : 0;
            const bTime = b.lastMessageTime ? new Date(b.lastMessageTime).getTime() : 0;
            return bTime - aTime; // Most recent first
        });

    return (
        <div className="chat-page-container">

            <main className="chat-main-content">
                <aside className="chat-sidebar">
                    <div className="sidebar-header">
                        <h2>Messages</h2>
                        <div className="search-container1">
                            <i className="fas fa-search search-icon"></i>
                            <input
                                type="text"
                                placeholder="Search users..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="conversation-list">
                        {displayConversations.map((user: any) => (
                            <div
                                key={user.username}
                                className={`conversation-item ${recipient === user.username ? 'active' : ''} ${user.unreadCount > 0 ? 'unread' : ''}`}
                                onClick={() => setRecipient(user.username)}
                            >
                                <img
                                    src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
                                    alt={user.username}
                                    className="avatar"
                                />
                                <div className="conv-details">
                                    <div className="conv-header">
                                        <span className="conv-name">{user.fullName || user.username}</span>
                                        {user.lastMessageTime && (
                                            <span className="conv-time">
                                                {new Date(user.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        )}
                                    </div>
                                    <div className="conv-last-msg-wrapper">
                                        <div className="conv-last-msg">
                                            {user.lastMessage ? (
                                                user.lastMessageType === 'IMAGE' ? '📷 Image' : user.lastMessage
                                            ) : 'Start a conversation'}
                                        </div>
                                        {user.unreadCount > 0 && (
                                            <span className="unread-badge">{user.unreadCount}</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {displayConversations.length === 0 && (
                            <div style={{ padding: '20px', textAlign: 'center', color: '#9ca3af' }}>
                                {searchTerm ? 'No users found' : 'No conversations yet'}
                            </div>
                        )}
                    </div>
                </aside>

                <section className="chat-window">
                    {recipient ? (
                        <>
                            <div className="chat-header">
                                <div
                                    className="header-user-info"
                                    onClick={() => recipientData?.id && navigate(`/profile?userId=${recipientData.id}`)}
                                    style={{ cursor: recipientData?.id ? 'pointer' : 'default' }}
                                >
                                    <img
                                        src={recipientData?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${recipient}`}
                                        className="avatar"
                                        alt={recipient}
                                    />
                                    <div>
                                        <h3>{recipientData?.fullName || recipient}</h3>
                                        <span className="user-status">Click to view profile</span>
                                    </div>
                                </div>
                                <div className="header-actions">
                                    <div className="dropdown">
                                        <button className="icon-btn" onClick={() => setShowDeleteMenu(!showDeleteMenu)}>
                                            <i className="fas fa-ellipsis-v"></i>
                                        </button>
                                        {showDeleteMenu && (
                                            <div className="dropdown-menu">
                                                <button className="dropdown-item" onClick={handleDeleteConversation}>
                                                    <i className="fas fa-trash"></i> Delete Conversation
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="message-area">
                                {messages.map((msg, idx) => (
                                    <div
                                        key={idx}
                                        className={`message-bubble ${msg.sender === currentUser.username ? 'sent' : 'received'}`}
                                    >
                                        {msg.type === 'IMAGE' ? (
                                            <img src={chatService.getFileUrl(msg.content)} alt="sent" className="message-img" />
                                        ) : (
                                            <span>{msg.content}</span>
                                        )}
                                        <div className="message-time">
                                            {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                                        </div>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>

                            <div className="input-area">
                                <button className="icon-btn" onClick={() => fileInputRef.current?.click()}>
                                    <i className="fas fa-paperclip"></i>
                                </button>
                                <div className="input-wrapper">
                                    <input
                                        type="text"
                                        placeholder="Type a message..."
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    />
                                    <button className="icon-btn" onClick={() => setShowEmojiPicker(!showEmojiPicker)}>
                                        <i className="far fa-smile"></i>
                                    </button>
                                </div>
                                <button className="send-btn" onClick={handleSend}>
                                    <i className="fas fa-paper-plane"></i>
                                </button>
                                {showEmojiPicker && (
                                    <div className="emoji-picker-container">
                                        <EmojiPicker onEmojiClick={onEmojiClick} />
                                    </div>
                                )}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    hidden
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                />
                            </div>
                        </>
                    ) : (
                        <div className="no-chat-selected">
                            <p>Select a conversation to start messaging</p>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
};

export default ChatPage;
