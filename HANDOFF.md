# Handoff: Notion-style workspace (Supabase)

**작성일:** 2025-12-07  
**프로젝트 경로:** `c:\Users\user\Documents\7\notion-clone-ui`  
**상위 폴더 주의:** `Documents\7`에서 `npm run dev` 실행 시 다른 Next 프로젝트가 뜰 수 있음. **반드시 `notion-clone-ui`에서 실행.**

---

## 목표

- 노션과 **비슷한 UI** + **페이지 CRUD**
- **Supabase Auth (Google OAuth)** + **Postgres** (`public.pages`, RLS)
- ~~SQLite / Prisma / Hono API~~ → 제거됨

---

## 실행 방법

```bash
cd notion-clone-ui
cp .env.example .env
# VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY 설정
# Google Provider + Redirect URL 설정 (README 참고)

npm install
npm run dev
```

| 서비스 | URL |
|--------|-----|
| 프론트 | http://localhost:5173/ |
| OAuth callback | http://localhost:5173/auth/callback |

---

## 아키텍처

```
Vite React (src/)
  ├── @supabase/supabase-js (세션 + PostgREST)
  └── public.pages (RLS: user_id = auth.uid())

Supabase Auth (Google) → auth.users
  └── trigger → welcome page insert
```

### 주요 경로

| 경로 | 역할 |
|------|------|
| `src/lib/supabase.ts` | Supabase 클라이언트 |
| `src/api/pages.ts` | 페이지 CRUD + 트리 빌드 |
| `src/api/auth.ts` | Google OAuth, `AuthUser` 매핑 |
| `src/types/database.ts` | DB 타입 (MCP generate 기반) |
| `supabase/migrations/001_pages.sql` | 스키마·RLS·트리거 |

---

## 구현 완료

- Google 로그인 / 로그아웃, PKCE callback
- 페이지 트리, CRUD, BlockEditor 자동 저장
- 신규 사용자 웰컴 페이지 (DB 트리거)

## UI만 있거나 미구현

검색, 공유, 댓글, 즐겨찾기, 커버/아이콘 피커, DnD 등 — 준비 중 토스트

---

## Supabase 프로젝트

- Ref: `qcdhpcpivmkuuxadmwel` (MCP 연결됨)
- MCP로 `pages_rls_and_welcome_trigger` 마이그레이션 적용 완료

---

## 알려운 이슈 / 운영

- Google Provider 미설정 시 OAuth 실패 → README 체크리스트
- `.env`는 gitignore

---

## 권장 다음 작업

1. 이모지 피커 + 커버 (`icon`, `cover`, `cover_type` PATCH는 API layer에 이미 있음)
2. 사이드바 DnD + `parent_id` / `sort_order`
3. React Router 페이지 URL