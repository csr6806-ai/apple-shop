"use client";

import { type ReactNode, useRef, useState } from "react";

const THRESHOLD = 72;

export default function CartSwipeRow({
  onDelete,
  children,
}: {
  onDelete: () => void;
  children: ReactNode;
}) {
  const startX = useRef(0);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-lg">
      <div
        className="absolute inset-y-0 right-0 flex w-20 items-center justify-center bg-deep-red text-xs font-semibold text-white"
        aria-hidden
      >
        삭제
      </div>
      <div
        className={`relative bg-white ${dragging ? "" : "transition-transform duration-200"}`}
        style={{ transform: `translateX(${offset}px)` }}
        onTouchStart={(e) => {
          startX.current = e.touches[0].clientX;
          setDragging(true);
        }}
        onTouchMove={(e) => {
          const dx = e.touches[0].clientX - startX.current;
          setOffset(Math.max(-96, Math.min(0, dx)));
        }}
        onTouchEnd={() => {
          setDragging(false);
          if (offset <= -THRESHOLD) {
            setOffset(0);
            onDelete();
          } else {
            setOffset(0);
          }
        }}
        onTouchCancel={() => {
          setDragging(false);
          setOffset(0);
        }}
      >
        {children}
      </div>
    </div>
  );
}
