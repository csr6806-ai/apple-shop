"use client";

import CartDrawer from "@/components/cart/CartDrawer";
import { AuthProvider } from "@/contexts/AuthContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <CartDrawer />
    </AuthProvider>
  );
}
