"use client";

import { useCallback, useState } from "react";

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
        open: (options?: {
          q?: string;
          left?: number | string;
          top?: number | string;
          popupTitle?: string;
          popupKey?: string;
          autoClose?: boolean;
        }) => void;
        embed: (
          element: HTMLElement,
          options?: { q?: string; autoClose?: boolean },
        ) => void;
      };
    };
  }
}

const SCRIPT_ID = "daum-postcode-script";
const SCRIPT_SRC =
  "https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";

export function loadDaumScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("window unavailable"));
  }
  if (window.daum?.Postcode) return Promise.resolve();

  const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
  if (existing) {
    return new Promise((resolve, reject) => {
      if (window.daum?.Postcode) {
        resolve();
        return;
      }
      const onLoad = () => {
        cleanup();
        resolve();
      };
      const onError = () => {
        cleanup();
        reject(new Error("주소 검색 스크립트 로드 실패"));
      };
      const cleanup = () => {
        existing.removeEventListener("load", onLoad);
        existing.removeEventListener("error", onError);
      };
      existing.addEventListener("load", onLoad);
      existing.addEventListener("error", onError);
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("주소 검색 스크립트 로드 실패"));
    document.body.appendChild(script);
  });
}

export function parseDaumAddress(data: DaumAddressResult) {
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

  return {
    zipCode: data.zonecode,
    address: `${base}${extra}`.trim(),
  };
}

export function useDaumPostcode() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const ensureReady = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      await loadDaumScript();
      if (!window.daum?.Postcode) {
        throw new Error("Postcode API unavailable");
      }
      return true;
    } catch (e) {
      console.error(e);
      setError("주소 검색 서비스를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, setError, ensureReady };
}
