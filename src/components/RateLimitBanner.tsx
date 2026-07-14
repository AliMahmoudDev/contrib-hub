import { AlertTriangle, X } from "lucide-react";
import { useEffect, useState } from "react";

interface RateLimitBannerProps {
  remaining: number;
  limit: number;
  resetTime: number;
}

export function RateLimitBanner({ remaining, limit, resetTime }: RateLimitBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const [timeUntilReset, setTimeUntilReset] = useState("");

  const percentage = (remaining / limit) * 100;
  const isWarning = percentage <= 20;
  const isCritical = percentage <= 5;

  useEffect(() => {
    const updateTimer = () => {
      const now = Math.floor(Date.now() / 1000);
      const diff = resetTime - now;
      if (diff <= 0) {
        setTimeUntilReset("Resetting soon...");
        return;
      }
      const minutes = Math.floor(diff / 60);
      const seconds = diff % 60;
      setTimeUntilReset(`${minutes}m ${seconds}s`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [resetTime]);

  if (dismissed || !isWarning) return null;

  return (
    <div
      className={`flex items-center gap-3 px-4 py-2 text-sm ${
        isCritical
          ? "bg-red-50 text-red-800 border-b border-red-200"
          : "bg-amber-50 text-amber-800 border-b border-amber-200"
      }`}
      role="alert"
    >
      <AlertTriangle className={`h-4 w-4 shrink-0 ${isCritical ? "text-red-500" : "text-amber-500"}`} />
      <p>
        <span className="font-medium">
          {isCritical ? "API rate limit critical" : "API rate limit warning"}:
        </span>{" "}
        {remaining}/{limit} requests remaining. Resets in {timeUntilReset}.
      </p>
      <button
        onClick={() => setDismissed(true)}
        className="ml-auto p-1 rounded hover:bg-black/5 transition-colors"
        aria-label="Dismiss banner"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
