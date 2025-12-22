import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/db";

import type { Metadata } from "next";

interface SizeChartPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: SizeChartPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({
    where: { slug },
    select: { name: true },
  });

  if (!category) {
    return { title: "Size Chart Not Found" };
  }

  return {
    title: `${category.name} Size Chart | GarmentLoop`,
    description: `Size guide and measurements for ${category.name} at GarmentLoop Pakistan`,
  };
}

export const revalidate = 3600; // Revalidate every hour

export default async function SizeChartPage({ params }: SizeChartPageProps) {
  const { slug } = await params;

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      sizeChart: true,
    },
  });

  if (!category || !category.sizeChart) {
    notFound();
  }

  // Parse measurements from JSON string
  const measurements = JSON.parse(category.sizeChart.measurements) as Record<
    string,
    Record<string, number>
  >;
  const sizes = Object.keys(measurements);
  const firstSizeMeasurements = sizes.length > 0 ? measurements[sizes[0] as string] : undefined;
  const measurementTypes = firstSizeMeasurements ? Object.keys(firstSizeMeasurements) : [];

  return (
    <div className="container-wide py-8">
      {/* Breadcrumbs */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/categories" className="hover:text-foreground">
          Categories
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link href={`/categories/${slug}`} className="hover:text-foreground">
          {category.name}
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground">Size Chart</span>
      </nav>

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{category.name} Size Chart</h1>
        <p className="mt-2 text-muted-foreground">
          Find your perfect fit with our comprehensive size guide
        </p>
      </div>

      {/* Size Table */}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-6 py-4 text-left font-medium">Size</th>
              {measurementTypes.map((type) => (
                <th key={type} className="px-6 py-4 text-left font-medium capitalize">
                  {type.replace(/_/g, " ")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sizes.map((size, index) => (
              <tr key={size} className={index !== sizes.length - 1 ? "border-b" : ""}>
                <td className="px-6 py-4 font-semibold">{size}</td>
                {measurementTypes.map((type) => {
                  const sizeMeasurements = measurements[size];
                  const value = sizeMeasurements?.[type];
                  return (
                    <td key={type} className="px-6 py-4">
                      {value} {category.sizeChart?.unit === "INCHES" ? "in" : "cm"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* How to Measure */}
      <div className="mt-8 rounded-lg border bg-muted/30 p-6">
        <h2 className="mb-4 text-lg font-semibold">How to Measure</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="font-medium">Chest</h3>
            <p className="text-sm text-muted-foreground">
              Measure around the fullest part of your chest, keeping the tape horizontal.
            </p>
          </div>
          <div>
            <h3 className="font-medium">Waist</h3>
            <p className="text-sm text-muted-foreground">
              Measure around your natural waistline, keeping the tape comfortably loose.
            </p>
          </div>
          <div>
            <h3 className="font-medium">Length</h3>
            <p className="text-sm text-muted-foreground">
              Measure from the highest point of the shoulder to the bottom hem.
            </p>
          </div>
          <div>
            <h3 className="font-medium">Sleeve</h3>
            <p className="text-sm text-muted-foreground">
              Measure from the shoulder seam to the end of the cuff.
            </p>
          </div>
        </div>
      </div>

      {/* Notes */}
      {category.sizeChart.notes ? (
        <div className="mt-6 rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">{category.sizeChart.notes}</p>
        </div>
      ) : null}

      {/* Tips */}
      <div className="mt-6 text-sm text-muted-foreground">
        <p>
          <strong>Tip:</strong> Measurements may vary slightly (±1-2 cm) due to the nature of
          garment production. When in doubt, size up.
        </p>
      </div>

      {/* Back Button */}
      <div className="mt-8">
        <Button variant="outline" asChild>
          <Link href={`/categories/${slug}`}>Back to {category.name}</Link>
        </Button>
      </div>
    </div>
  );
}
