"use client";

import CartDrawer from "@/components/cart/CartDrawer";
import CartResumeBanner from "@/components/cart/CartResumeBanner";
import BackToTop from "@/components/ui/BackToTop";
import Toast from "@/components/ui/Toast";
import { AuthProvider } from "@/contexts/AuthContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <a
        href="#main-content"
        className="absolute left-4 top-4 z-[100] -translate-y-16 rounded-lg bg-white px-4 py-2 text-sm font-semibold shadow-lg transition focus:translate-y-0"
      >
        본문으로 건너뛰기
      </a>
      {children}
      <CartDrawer />
      <CartResumeBanner />
      <Toast />
      <BackToTop />
    </AuthProvider>
  );
}
