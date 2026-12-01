"use client";

import { create } from "zustand";

export type ToastAction = {
  label: string;
  href?: string;
  onClick?: () => void;
};

interface ToastState {
  message: string;
  visible: boolean;
  action: ToastAction | null;
  show: (message: string, action?: ToastAction | null) => void;
  hide: () => void;
}

let timer: ReturnType<typeof setTimeout> | null = null;

export const useToastStore = create<ToastState>((set) => ({
  message: "",
  visible: false,
  action: null,
  show: (message, action = null) => {
    if (timer) clearTimeout(timer);
    set({ message, visible: true, action: action ?? null });
    timer = setTimeout(() => set({ visible: false, action: null }), 3200);
  },
  hide: () => {
    if (timer) clearTimeout(timer);
    set({ visible: false, action: null });
  },
}));
