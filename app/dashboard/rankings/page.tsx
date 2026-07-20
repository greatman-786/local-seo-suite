import Link from "next/link";
import { getSelectedBusiness } from "@/lib/current-business";
import { prisma } from "@/lib/prisma";
import { Card, CardTitle, EmptyState, Metric, Badge } from "@/components/ui";
import { Search } from "lucide-react";
import { difficultyColor, formatNumber } from "@/lib/utils";

export default async function RankingsPage({ searchParams }: { searchParams: { biz?: string } }) {
  const { business } = await getSelectedBusiness(searchParams.biz);
  if (!business) {
    return (
      <EmptyState
        title="Add a business first"
        description="Rank tracking is per location."
        action={<Link href="/dashboard/onboarding" className="btn-primary">Add business</Link>}
      />
    );
  }

  const keywords = await prisma.keyword.findMany({
    where: { businessId: business.id, status: "tracking" },
    include: {
      rankings: { orderBy: { capturedAt: "desc" }, take: 1 },
    },
    orderBy: { opportunityScore: "desc" },
  });

  const ranked = keywords.filter((k) => k.rankings.length > 0);
  const top3 = ranked.filter((k) => (k.rankings[0]?.position ?? 999) <= 3).length;
  const top10 = ranked.filter((k) => (k.rankings[0]?.position ?? 999) <= 10).length;
  const avg = ranked.length === 0
    ? 0
    : Math.round(ranked.reduce((a, k) => a + (k.rankings[0]?.position ?? 0), 0) / ranked.length);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Search className="h-6 w-6 text-brand-600" /> Rank Tracking
          </h1>
          <p className="text-sm text-slate-600">{business.name}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <Metric label="Keywords tracked" value={formatNumber(keywords.length)} />
        <Metric label="In top 3" value={top3} hint="Local pack territory" />
        <Metric label="In top 10" value={top10} hint="Page 1" />
        <Metric label="Avg position" value={avg || "—"} />
      </div>

      <Card className="mt-6">
        <CardTitle>Current rankings</CardTitle>
        {keywords.length === 0 ? (
          <div className="py-6 text-center text-sm text-slate-500">
            No tracked keywords yet.{" "}
            <Link href={`/dashboard/keywords?biz=${business.id}`} className="text-brand-700 font-medium">
              Run keyword research →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200">
                  <th className="py-2 pr-3">Keyword</th>
                  <th className="py-2 pr-3 text-right">Volume</th>
                  <th className="py-2 pr-3 text-right">Difficulty</th>
                  <th className="py-2 pr-3 text-right">Position</th>
                  <th className="py-2 pr-3">SERP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {keywords.map((k) => {
                  const r = k.rankings[0];
                  return (
                    <tr key={k.id}>
                      <td className="py-3 pr-3">
                        <div className="font-medium text-slate-900">{k.phrase}</div>
                        <div className="text-xs text-slate-500">{k.intent}</div>
                      </td>
                      <td className="py-3 pr-3 text-right text-slate-700">{formatNumber(k.searchVolume)}/mo</td>
                      <td className={`py-3 pr-3 text-right font-medium ${difficultyColor(k.difficulty)}`}>{k.difficulty ?? "—"}</td>
                      <td className="py-3 pr-3 text-right">
                        {r ? (
                          <Badge className={r.position <= 3 ? "bg-emerald-100 text-emerald-800" : r.position <= 10 ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-700"}>
                            #{r.position}
                          </Badge>
                        ) : (
                          <span className="text-xs text-slate-400">Not yet measured</span>
                        )}
                      </td>
                      <td className="py-3 pr-3 text-xs text-slate-600">{r?.serpFeature ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-4 text-xs text-slate-500">
          Live rank tracking requires Google Search Console + SerpApi (or similar). MVP shows last-measured positions from the database.
        </p>
      </Card>
    </div>
  );
}
