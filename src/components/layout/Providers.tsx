"use client";

import CartDrawer from "@/components/cart/CartDrawer";
import CartResumeBanner from "@/components/cart/CartResumeBanner";
import AnnouncementBar from "@/components/ui/AnnouncementBar";
import BackToTop from "@/components/ui/BackToTop";
import Toast from "@/components/ui/Toast";
import { AuthProvider } from "@/contexts/AuthContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AnnouncementBar />
      {children}
      <CartDrawer />
      <CartResumeBanner />
      <Toast />
      <BackToTop />
    </AuthProvider>
  );
}
