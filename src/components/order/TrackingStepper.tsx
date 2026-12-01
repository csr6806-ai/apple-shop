import type { OrderStatus } from "@/types";
import CopyTextButton from "@/components/ui/CopyTextButton";
import {
  getCarrierTrackingUrl,
  getTrackingStepIndex,
  TRACKING_STEPS,
} from "@/lib/order-tracking";

export default function TrackingStepper({
  status,
  trackingNumber,
}: {
  status: OrderStatus;
  trackingNumber?: string | null;
}) {
  const active = getTrackingStepIndex(status);

  return (
    <div>
      <ol className="grid gap-2 sm:grid-cols-4">
        {TRACKING_STEPS.map((step, index) => {
          const done = index <= active;
          return (
            <li
              key={step.key}
              className={`rounded-lg border px-3 py-2 ${
                done
                  ? "border-forest-green/40 bg-forest-green/5"
                  : "border-border bg-white"
              }`}
            >
              <p
                className={`text-xs font-bold ${
                  done ? "text-forest-green" : "text-muted"
                }`}
              >
                {index + 1}. {step.label}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                {step.description}
              </p>
            </li>
          );
        })}
      </ol>
      {trackingNumber && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <a
            href={getCarrierTrackingUrl(trackingNumber)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex text-sm font-semibold text-deep-red underline-offset-2 hover:underline"
          >
            송장 {trackingNumber} · 택배 조회 열기
          </a>
          <CopyTextButton value={trackingNumber} label="송장 복사" />
        </div>
      )}
    </div>
  );
}
