import React, { useState } from 'react';

interface CommentInputProps {
    initialValue?: string;
    placeholder?: string;
    onSubmit: (content: string) => void;
    onCancel?: () => void;
    avatar?: string;
    username?: string;
    submitLabel?: string;
    autoFocus?: boolean;
}

const CommentInput: React.FC<CommentInputProps> = ({
    initialValue = '',
    placeholder = 'Write a comment...',
    onSubmit,
    onCancel,
    avatar,
    username,
    submitLabel = 'Post',
    autoFocus = false
}) => {
    const [content, setContent] = useState(initialValue);

    const handleSubmit = () => {
        if (content.trim()) {
            onSubmit(content);
            setContent('');
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    return (
        <div className="comment-input-container">
            <div className="comment-input-avatar">
                {avatar ? (
                    <img src={avatar} alt={username || 'User'} />
                ) : (
                    <span>{(username || 'U').charAt(0).toUpperCase()}</span>
                )}
            </div>
            <div className="comment-input-field">
                <input
                    type="text"
                    placeholder={placeholder}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onKeyDown={handleKeyPress}
                    autoFocus={autoFocus}
                />
                <div className="comment-input-actions">
                    <button
                        className="comment-submit-btn"
                        onClick={handleSubmit}
                        disabled={!content.trim()}
                    >
                        {submitLabel}
                    </button>
                    {onCancel && (
                        <button className="comment-cancel-btn" onClick={onCancel}>
                            Cancel
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CommentInput;
