"use client";

import { useEffect } from "react";
import { trackProductView } from "@/components/products/RecentlyViewed";

export default function ProductViewTracker({ productId }: { productId: string }) {
  useEffect(() => {
    trackProductView(productId);
  }, [productId]);
  return null;
}
