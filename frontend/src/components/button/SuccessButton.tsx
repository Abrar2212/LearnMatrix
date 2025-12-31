import React from 'react';
import './SuccessButton.css';

interface SuccessButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
}

const SuccessButton: React.FC<SuccessButtonProps> = ({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`success-btn ${className}`}
    >
      {children}
    </button>
  );
};

export default SuccessButton;
