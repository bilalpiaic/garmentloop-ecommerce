"use client";

import { cn } from "@/lib/utils/cn";

interface FitIndicatorProps {
  fitType: string;
  className?: string;
  showLabel?: boolean;
}

const FIT_DESCRIPTIONS = {
  SLIM: {
    label: "Slim Fit",
    description: "Close to the body, tailored cut",
    position: 0,
  },
  REGULAR: {
    label: "Regular Fit",
    description: "Classic, comfortable fit",
    position: 1,
  },
  RELAXED: {
    label: "Relaxed Fit",
    description: "Loose, casual fit",
    position: 2,
  },
} as const;

/**
 * Fit type indicator component
 * Shows a visual representation of the garment fit
 */
export function FitIndicator({
  fitType,
  className,
  showLabel = true,
}: FitIndicatorProps) {
  const fit = FIT_DESCRIPTIONS[fitType as keyof typeof FIT_DESCRIPTIONS] || FIT_DESCRIPTIONS.REGULAR;

  return (
    <div className={cn("space-y-2", className)}>
      {showLabel ? <div className="flex items-center justify-between text-sm">
          <span className="font-medium">{fit.label}</span>
          <span className="text-muted-foreground">{fit.description}</span>
        </div> : null}

      {/* Visual Indicator */}
      <div className="flex items-center gap-1">
        {/* Slim */}
        <div className="flex flex-col items-center gap-1">
          <div
            className={cn(
              "h-8 w-4 rounded-sm transition-colors",
              fit.position === 0 ? "bg-primary" : "bg-muted"
            )}
          />
          <span className="text-2xs text-muted-foreground">Slim</span>
        </div>

        {/* Regular */}
        <div className="flex flex-col items-center gap-1">
          <div
            className={cn(
              "h-8 w-6 rounded-sm transition-colors",
              fit.position === 1 ? "bg-primary" : "bg-muted"
            )}
          />
          <span className="text-2xs text-muted-foreground">Regular</span>
        </div>

        {/* Relaxed */}
        <div className="flex flex-col items-center gap-1">
          <div
            className={cn(
              "h-8 w-8 rounded-sm transition-colors",
              fit.position === 2 ? "bg-primary" : "bg-muted"
            )}
          />
          <span className="text-2xs text-muted-foreground">Relaxed</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Compact fit badge for product cards
 */
export function FitBadge({ fitType }: { fitType: string }) {
  const fit = FIT_DESCRIPTIONS[fitType as keyof typeof FIT_DESCRIPTIONS] || FIT_DESCRIPTIONS.REGULAR;

  return (
    <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-2xs">
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          fit.position === 0 && "w-1",
          fit.position === 1 && "w-1.5",
          fit.position === 2 && "w-2",
          "bg-primary"
        )}
      />
      {fit.label}
    </span>
  );
}
