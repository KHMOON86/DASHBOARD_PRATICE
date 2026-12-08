import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function AuthCallback() {
  const [message, setMessage] = useState('로그인 처리 중…')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const params = new URLSearchParams(window.location.search)
      const code = params.get('code')
      if (!code) {
        if (!cancelled) {
          setMessage('인증 코드가 없습니다. 다시 로그인해 주세요.')
        }
        return
      }

      const { error } = await supabase.auth.exchangeCodeForSession(code)
      if (cancelled) return

      if (error) {
        setMessage(error.message)
        return
      }

      window.history.replaceState({}, '', '/')
      window.location.replace('/')
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <p className="auth-callback-msg">{message}</p>
        {message !== '로그인 처리 중…' && (
          <a href="/" className="auth-callback-link">
            로그인 화면으로
          </a>
        )}
      </div>
    </div>
  )
}