import { Suspense } from "react";
import { CategoryDetailTemplate } from "@/components/categories/category-detail-template";
import type { CategorySlug } from "@/types/domain";

async function CategoryDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CategoryDetailTemplate slug={slug as CategorySlug} />;
}

export default function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="py-8 text-sm text-slate-500">Loading category...</div>}>
      <CategoryDetailLoader params={params} />
    </Suspense>
  );
}
