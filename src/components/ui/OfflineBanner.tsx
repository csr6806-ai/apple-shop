"use client";

import { useEffect, useState } from "react";

export default function OfflineBanner() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-0 z-[90] border-t border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs font-semibold text-amber-950 safe-pb"
    >
      오프라인 상태입니다. 연결이 복구되면 다시 시도해 주세요.
    </div>
  );
}
