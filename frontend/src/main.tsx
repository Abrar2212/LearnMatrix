import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Suppress external script errors (like checkout popup errors from extensions)
window.addEventListener('error', (event) => {
  if (event.message?.includes('checkout popup config') || 
      event.message?.includes('core.js')) {
    event.preventDefault();
    console.warn('Suppressed external script error:', event.message);
  }
});

window.addEventListener('unhandledrejection', (event) => {
  if (event.reason?.message?.includes('checkout popup config')) {
    event.preventDefault();
    console.warn('Suppressed external promise rejection:', event.reason);
  }
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
