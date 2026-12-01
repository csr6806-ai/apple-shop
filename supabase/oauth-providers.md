# 카카오 / 네이버 Provider 등록 (프로젝트: gdmfxmxzppyemwscnpwj)

## 공통 Redirect

| 위치 | URL |
|------|-----|
| 카카오·네이버 개발자 콘솔 Callback | `https://gdmfxmxzppyemwscnpwj.supabase.co/auth/v1/callback` |
| Supabase → Authentication → URL Configuration → Redirect URLs | `http://localhost:3000/auth/callback` |
| 배포 후 추가 | `https://YOUR_DOMAIN.vercel.app/auth/callback` |
| Site URL | `http://localhost:3000` (배포 시 Vercel 도메인) |

## 카카오 (내장 Provider)

1. [Kakao Developers](https://developers.kakao.com) 앱 생성 → REST API 키 / Client Secret
2. 플랫폼 → Web → 사이트 도메인 등록
3. Redirect URI에 위 Supabase callback 등록
4. Supabase → Authentication → Providers → **Kakao** ON → Client ID / Secret 입력

## 네이버 (Custom Provider)

1. [Naver Developers](https://developers.naver.com) → 네이버 로그인 앱
2. 이메일 **필수 동의**
3. Callback URL = Supabase callback
4. Edge Function 배포:
   ```bash
   npx supabase login
   npx supabase functions deploy naver-userinfo --no-verify-jwt --project-ref gdmfxmxzppyemwscnpwj
   ```
   또는 Vercel에 이미 배포된 `/api/auth/naver-userinfo` 사용
5. Supabase → Custom Providers:
   - Identifier: `naver`
   - Authorization: `https://nid.naver.com/oauth2/authorize`
   - Token: `https://nid.naver.com/oauth2/token`
   - Userinfo: `https://gdmfxmxzppyemwscnpwj.supabase.co/functions/v1/naver-userinfo`
   - Scopes: `profile`

앱에서는 `signInWithOAuth({ provider: 'kakao' })` / `provider: 'custom:naver'` 로 호출합니다.
