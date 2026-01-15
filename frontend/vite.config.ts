import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    global: 'window',
  },
  server: {
    port: 3000,
    strictPort: true, // Exit if port 3000 is already in use
    host: '0.0.0.0', // Allow access from network
  },
})
