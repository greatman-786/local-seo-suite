import Link from "next/link";
import { getSelectedBusiness } from "@/lib/current-business";
import { prisma } from "@/lib/prisma";
import { Card, CardTitle, EmptyState } from "@/components/ui";
import { Users } from "lucide-react";

export default async function CompetitorsPage({ searchParams }: { searchParams: { biz?: string } }) {
  const { business } = await getSelectedBusiness(searchParams.biz);
  if (!business) {
    return (
      <EmptyState
        title="Add a business first"
        description="Competitor analysis is per location."
        action={<Link href="/dashboard/onboarding" className="btn-primary">Add business</Link>}
      />
    );
  }

  const competitors = await prisma.competitor.findMany({
    where: { businessId: business.id },
    orderBy: { rank: "asc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
        <Users className="h-6 w-6 text-brand-600" /> Competitors
      </h1>
      <p className="text-sm text-slate-600">{business.name}</p>

      <Card className="mt-6">
        <CardTitle>Top local competitors</CardTitle>
        {competitors.length === 0 ? (
          <p className="text-sm text-slate-500">No competitors saved. Auto-discovery will surface them after a GBP audit + keyword research.</p>
        ) : (
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Rating</th>
                <th className="py-2 pr-3">Reviews</th>
                <th className="py-2 pr-3">Map rank</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {competitors.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 pr-3 font-medium text-slate-900">
                    {c.website ? (<a href={c.website} target="_blank" rel="noreferrer" className="hover:text-brand-700">{c.name}</a>) : c.name}
                  </td>
                  <td className="py-3 pr-3 text-amber-600">{c.rating ?? "—"}★</td>
                  <td className="py-3 pr-3">{c.reviewCount ?? "—"}</td>
                  <td className="py-3 pr-3">#{c.rank ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="mt-4 text-xs text-slate-500">
          Full competitor intelligence (backlinks, content gap, ranking comparison) requires Ahrefs/SEMrush API integration.
        </p>
      </Card>
    </div>
  );
}
