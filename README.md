# Notion-style workspace (Supabase)

노션과 유사한 UI에 **Supabase Postgres + Google 로그인**이 붙은 데모 프로젝트입니다. 페이지 데이터는 `public.pages`에 저장되며 RLS로 사용자별로 격리됩니다.

## 요구 사항

- Node.js 20+
- npm
- Supabase 프로젝트 (Google OAuth 설정 완료)

## 환경 변수

```bash
cp .env.example .env
```

| 변수 | 설명 |
|------|------|
| `VITE_SUPABASE_URL` | 프로젝트 URL (예: `https://xxxx.supabase.co`) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable 또는 anon 키 (프론트 전용, **service role 금지**) |

## Google OAuth 설정 (필수)

1. **Google Cloud Console** → OAuth 클라이언트 → 승인된 리디렉션 URI:
   - `https://<project-ref>.supabase.co/auth/v1/callback`
2. **Supabase Dashboard → Authentication → Providers → Google**: Enable, Client ID / Secret 입력
3. **Authentication → URL Configuration**:
   - Site URL: `http://localhost:5173`
   - Redirect URLs: `http://localhost:5173/auth/callback`

## 시작하기

```bash
npm install
npm run dev
```

웹: http://localhost:5173/

## 데이터베이스 스키마

마이그레이션 SQL: [`supabase/migrations/001_pages.sql`](supabase/migrations/001_pages.sql)

- `public.pages` — 페이지 트리, `blocks` jsonb
- RLS: `user_id = auth.uid()`
- 가입 시 `auth.users` 트리거로 웰컴 페이지 「시작하기」 자동 생성

## 기능

- Google 로그인 / 로그아웃 (`/auth/callback` PKCE)
- 사이드바 페이지 트리, CRUD, 블록 에디터 (debounce 자동 저장)

## 기술 스택

- React, Vite, CSS
- `@supabase/supabase-js` (Auth + PostgREST)
- Supabase Postgres (RLS)