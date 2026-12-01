"use client";

import { useCallback, useEffect, useState } from "react";

export interface DaumAddressResult {
  zonecode: string;
  address: string;
  roadAddress: string;
  jibunAddress: string;
  buildingName?: string;
  apartment?: string;
  userSelectedType?: "R" | "J";
}

declare global {
  interface Window {
    daum?: {
      Postcode: new (options: {
        oncomplete: (data: DaumAddressResult) => void;
        onclose?: (state: "FORCE_CLOSE" | "COMPLETE_CLOSE") => void;
        width?: string | number;
        height?: string | number;
      }) => {
        open: () => void;
        embed: (element: HTMLElement) => void;
      };
    };
  }
}

const SCRIPT_ID = "daum-postcode-script";
const SCRIPT_SRC =
  "https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";

function loadDaumScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject();
  if (window.daum?.Postcode) return Promise.resolve();

  const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject());
      if (window.daum?.Postcode) resolve();
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("주소 검색 스크립트 로드 실패"));
    document.head.appendChild(script);
  });
}

export function useDaumPostcode() {
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadDaumScript()
      .then(() => {
        if (!cancelled) setReady(true);
      })
      .catch(() => {
        if (!cancelled) setReady(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const openPostcode = useCallback(
    (onComplete: (result: {
      zipCode: string;
      address: string;
    }) => void) => {
      if (!window.daum?.Postcode) {
        alert("주소 검색 서비스를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
        return;
      }

      setLoading(true);

      const postcode = new window.daum.Postcode({
        oncomplete: (data) => {
          const base =
            data.userSelectedType === "R"
              ? data.roadAddress || data.address
              : data.jibunAddress || data.address;
          const extra =
            data.buildingName && data.apartment === "Y"
              ? ` (${data.buildingName})`
              : data.buildingName
                ? ` ${data.buildingName}`
                : "";

          onComplete({
            zipCode: data.zonecode,
            address: `${base}${extra}`.trim(),
          });
          setLoading(false);
        },
        onclose: () => setLoading(false),
        width: "100%",
        height: "100%",
      });

      // 모바일/데스크톱 모두 안정적인 팝업 방식 (국내 쇼핑몰 표준)
      postcode.open();
    },
    [],
  );

  return { ready, loading, openPostcode };
}
