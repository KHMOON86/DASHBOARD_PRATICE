import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from './context/AuthContext.tsx'
import { ToastProvider } from './components/Toast.tsx'
import { AuthCallback } from './components/AuthCallback.tsx'
import './index.css'
import App from './App.tsx'

const isAuthCallback = window.location.pathname === '/auth/callback'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <ToastProvider>
        {isAuthCallback ? <AuthCallback /> : <App />}
      </ToastProvider>
    </AuthProvider>
  </StrictMode>,
)