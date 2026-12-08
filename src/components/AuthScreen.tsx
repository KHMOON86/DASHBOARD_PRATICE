import { useState } from 'react'
import { signInWithGoogle } from '../api/auth'
import { isSupabaseConfigured } from '../lib/supabase'

export function AuthScreen() {
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const onGoogle = async () => {
    setError(null)
    setSubmitting(true)
    try {
      const { error: authError } = await signInWithGoogle()
      if (authError) setError(authError.message)
    } catch (err) {
      setError(err instanceof Error ? err.message : '로그인에 실패했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="auth-logo">N</span>
          <h1>워크스페이스</h1>
          <p>노션 스타일 페이지를 만들고 관리하세요.</p>
        </div>

        {!isSupabaseConfigured && (
          <p className="auth-error">
            `.env`에 VITE_SUPABASE_URL 과 VITE_SUPABASE_PUBLISHABLE_KEY 가 없습니다. dev 서버를
            재시작하세요.
          </p>
        )}

        {error && <p className="auth-error">{error}</p>}

        <button
          type="button"
          className="auth-submit auth-google"
          disabled={submitting || !isSupabaseConfigured}
          onClick={onGoogle}
        >
          {submitting ? '이동 중…' : 'Google로 계속'}
        </button>

        <p className="auth-hint">
          Supabase에서 Google 로그인이 활성화되어 있어야 합니다. README의 설정 체크리스트를
          확인하세요.
        </p>
      </div>
    </div>
  )
}