import Link from "next/link";
import { getSelectedBusiness } from "@/lib/current-business";
import { prisma } from "@/lib/prisma";
import { Card, CardTitle, EmptyState, Metric } from "@/components/ui";
import { BarChart3 } from "lucide-react";

export default async function ReportsPage({ searchParams }: { searchParams: { biz?: string } }) {
  const { business } = await getSelectedBusiness(searchParams.biz);
  if (!business) {
    return (
      <EmptyState
        title="Add a business first"
        description="Reporting requires a business profile."
        action={<Link href="/dashboard/onboarding" className="btn-primary">Add business</Link>}
      />
    );
  }

  const [kwCount, reviewCount, citCount, auditCount] = await Promise.all([
    prisma.keyword.count({ where: { businessId: business.id, status: "tracking" } }),
    prisma.review.count({ where: { businessId: business.id } }),
    prisma.citation.count({ where: { businessId: business.id } }),
    prisma.gbpAudit.count({ where: { businessId: business.id } }),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
        <BarChart3 className="h-6 w-6 text-brand-600" /> Reports
      </h1>
      <p className="text-sm text-slate-600">{business.name}</p>

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <Metric label="Keywords" value={kwCount} />
        <Metric label="Reviews" value={reviewCount} />
        <Metric label="Citations" value={citCount} />
        <Metric label="GBP audits" value={auditCount} />
      </div>

      <Card className="mt-6">
        <CardTitle>White-label PDF reports</CardTitle>
        <p className="text-sm text-slate-600">
          Generate branded monthly reports for clients combining GBP scores, citation health, ranking
          trends, and review velocity. Pro feature — coming in Phase 2.
        </p>
        <div className="mt-3 flex gap-2">
          <button className="btn-secondary" disabled>Configure white-label</button>
          <button className="btn-primary" disabled>Generate PDF</button>
        </div>
      </Card>
    </div>
  );
}
