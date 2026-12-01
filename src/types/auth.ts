export interface UserProfile {
  id: string;
  email: string;
  name: string;
  phone: string;
  loginId: string;
  provider: "email" | "kakao" | "naver" | "local";
  createdAt: string;
}

export interface AuthSessionUser {
  id: string;
  email: string;
}
