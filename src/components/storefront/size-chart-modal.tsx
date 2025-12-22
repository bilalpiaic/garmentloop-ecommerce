"use client";

import { Ruler, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface SizeChartData {
  id: string;
  measurements: Record<string, Record<string, number>>;
  unit: string;
}

interface SizeChartModalProps {
  categoryName: string;
  sizeChart: SizeChartData;
}

/**
 * Size chart modal component
 * Displays size measurements in a table with cm/inches toggle
 */
export function SizeChartModal({ categoryName, sizeChart }: SizeChartModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [unit, setUnit] = useState<"cm" | "inches">(
    sizeChart.unit === "INCHES" ? "inches" : "cm"
  );

  const measurements = sizeChart.measurements;
  const sizes = Object.keys(measurements);
  const firstSize = sizes[0];
  const measurementTypes = firstSize ? Object.keys(measurements[firstSize] ?? {}) : [];

  // Convert cm to inches if needed
  const convertValue = (value: number): string => {
    if (unit === "inches") {
      return (value / 2.54).toFixed(1);
    }
    return value.toString();
  };

  return (
    <>
      {/* Trigger Button */}
      <Button
        variant="ghost"
        size="sm"
        className="text-primary"
        onClick={() => setIsOpen(true)}
      >
        <Ruler className="mr-1 h-4 w-4" />
        Size Guide
      </Button>

      {/* Modal Backdrop */}
      {isOpen ? <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={() => setIsOpen(false)}
        >
          {/* Modal Content */}
          <div
            className="relative mx-4 max-h-[90vh] w-full max-w-2xl overflow-auto rounded-lg bg-background p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Size Chart</h2>
                <p className="text-sm text-muted-foreground">
                  {categoryName} sizing guide
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-5 w-5" />
                <span className="sr-only">Close</span>
              </Button>
            </div>

            {/* Unit Toggle */}
            <div className="mb-4 flex items-center gap-2">
              <span className="text-sm font-medium">Measurements in:</span>
              <div className="flex rounded-md border">
                <button
                  className={cn(
                    "px-3 py-1 text-sm transition-colors",
                    unit === "cm"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  )}
                  onClick={() => setUnit("cm")}
                >
                  CM
                </button>
                <button
                  className={cn(
                    "border-l px-3 py-1 text-sm transition-colors",
                    unit === "inches"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  )}
                  onClick={() => setUnit("inches")}
                >
                  Inches
                </button>
              </div>
            </div>

            {/* Size Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium">Size</th>
                    {measurementTypes.map((type) => (
                      <th key={type} className="px-4 py-3 text-left font-medium capitalize">
                        {type.replace(/_/g, " ")}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sizes.map((size) => {
                    const sizeMeasurements = measurements[size];
                    return (
                      <tr key={size} className="border-b">
                        <td className="px-4 py-3 font-medium">{size}</td>
                        {measurementTypes.map((type) => (
                          <td key={type} className="px-4 py-3">
                            {convertValue(sizeMeasurements?.[type] ?? 0)} {unit}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* How to Measure */}
            <div className="mt-6 rounded-lg bg-muted/30 p-4">
              <h3 className="mb-2 font-medium">How to Measure</h3>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>
                  <strong>Chest:</strong> Measure around the fullest part of your
                  chest, keeping the tape horizontal.
                </li>
                <li>
                  <strong>Waist:</strong> Measure around your natural waistline,
                  keeping the tape comfortably loose.
                </li>
                <li>
                  <strong>Length:</strong> Measure from the highest point of the
                  shoulder to the bottom hem.
                </li>
                <li>
                  <strong>Sleeve:</strong> Measure from the shoulder seam to the
                  end of the cuff.
                </li>
              </ul>
            </div>

            {/* Note */}
            <p className="mt-4 text-xs text-muted-foreground">
              Note: Measurements may vary slightly (±1-2 cm) due to the nature
              of garment production. When in doubt, size up.
            </p>
          </div>
        </div> : null}
    </>
  );
}
