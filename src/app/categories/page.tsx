"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DemoDataBanner } from "@/components/shared/demo-data-banner";
import { useDashboard } from "@/lib/store/dashboard-store";

export default function CategoriesDirectoryPage() {
  const { state } = useDashboard();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Assessment Categories
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Seven independent measurement areas. Inspect definitions, raw numerators/denominators, examples, trends, and linked recommendations separately.
        </p>
      </div>

      <DemoDataBanner compact />

      <div className="grid gap-4 md:grid-cols-2">
        {state.categories.map((cat) => {
          const openCount = state.issues.filter(
            (i) => i.categorySlug === cat.slug && i.status !== "resolved"
          ).length;
          const catBenchmarks = state.benchmarks.filter(
            (b) => b.categorySlug === cat.slug && b.isActive
          );

          return (
            <Card key={cat.id} className="flex flex-col transition-colors hover:border-slate-700">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle>{cat.displayOrder}. {cat.name}</CardTitle>
                  <Badge variant={openCount > 0 ? "warning" : "neutral"}>
                    {openCount} active issue{openCount === 1 ? "" : "s"}
                  </Badge>
                </div>
                <CardDescription>{cat.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-2 text-xs text-slate-400">
                <p>
                  <strong className="text-slate-200">Measures:</strong>{" "}
                  {cat.whatItMeasures}
                </p>
                {cat.exclusionsNote && (
                  <p>
                    <strong className="text-slate-200">Boundary rule:</strong>{" "}
                    {cat.exclusionsNote}
                  </p>
                )}
                <div className="pt-1 flex flex-wrap gap-1.5">
                  {catBenchmarks.length > 0 ? (
                    catBenchmarks.map((bm) => (
                      <Badge key={bm.id} variant="outline">
                        {bm.metricLabel}: {bm.targetDisplay} (provisional)
                      </Badge>
                    ))
                  ) : (
                    <Badge variant="neutral">
                      Descriptive + behavioral descriptors (no pass/fail threshold)
                    </Badge>
                  )}
                </div>
              </CardContent>
              <CardFooter>
                <span className="text-xs text-slate-500">
                  5 tabs: Summary · Measurements · Issues · History · Recommendations
                </span>
                <Link
                  href={`/categories/${cat.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300 hover:underline whitespace-nowrap"
                >
                  Analyse
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
