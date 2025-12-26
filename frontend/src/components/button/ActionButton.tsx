import React from 'react';
import './ActionButton.css';

interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'contained' | 'outlined' | 'text';
  color?: 'primary' | 'secondary' | 'success' | 'error';
  children: React.ReactNode;
}

const ActionButton: React.FC<ActionButtonProps> = ({ 
  variant = 'contained', 
  color = 'primary', 
  children, 
  className = '',
  disabled,
  ...rest 
}) => {
  return (
    <button
      className={`action-btn action-btn-${variant} action-btn-${color} ${className}`}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
};

export default ActionButton;
