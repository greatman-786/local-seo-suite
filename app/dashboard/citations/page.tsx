import Link from "next/link";
import { getSelectedBusiness } from "@/lib/current-business";
import { prisma } from "@/lib/prisma";
import { Card, CardTitle, EmptyState, Metric, Badge, ProgressBar } from "@/components/ui";
import { runCitationScanAction } from "./actions";
import { Link2, RefreshCw, AlertTriangle, CircleX, CheckCircle2 } from "lucide-react";

export default async function CitationsPage({ searchParams }: { searchParams: { biz?: string } }) {
  const { business } = await getSelectedBusiness(searchParams.biz);
  if (!business) {
    return (
      <EmptyState
        title="Add a business first"
        description="Citation scans need a NAP profile."
        action={<Link href="/dashboard/onboarding" className="btn-primary">Add business</Link>}
      />
    );
  }

  const citations = await prisma.citation.findMany({
    where: { businessId: business.id },
    orderBy: [{ tier: "asc" }, { authority: "desc" }],
  });

  const totals = {
    total: citations.length,
    found: citations.filter((c) => c.status === "found" && c.consistent).length,
    inconsistent: citations.filter((c) => c.status === "inconsistent").length,
    missing: citations.filter((c) => c.status === "missing").length,
  };
  const score = totals.total === 0 ? 0 : Math.round((totals.found / totals.total) * 100);

  return (
    <div className="space-y-6">
      <Card className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 flex items-center gap-2">
              <Link2 className="h-6 w-6 text-brand-600" /> Citations & NAP
            </h1>
            <p className="mt-1 text-sm text-slate-600">{business.name} · {business.city ?? "—"}</p>
          </div>
          <form action={runCitationScanAction}>
            <input type="hidden" name="businessId" value={business.id} />
            <button className="btn-primary inline-flex items-center gap-2" type="submit">
              <RefreshCw className="h-4 w-4" /> {citations.length ? "Re-scan" : "Run scan"}
            </button>
          </form>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Consistency score" value={`${score}%`} hint={`${totals.found} of ${totals.total} consistent`} />
          <Metric label="Directories scanned" value={totals.total} />
          <Metric label="Inconsistent" value={totals.inconsistent} hint="Need fixing" />
          <Metric label="Missing" value={totals.missing} hint="Opportunities" />
        </div>
      </Card>

      {citations.length === 0 ? (
        <Card className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-8 text-slate-700 text-center">
          <Link2 className="h-12 w-12 rounded-2xl bg-brand-50 p-3 text-brand-700 mx-auto" />
          <h2 className="mt-4 text-xl font-semibold text-slate-900">Run your first citation scan</h2>
          <p className="mt-2 text-sm text-slate-600 max-w-xl mx-auto">
            Check your business listings across directories, spot inconsistent NAP details, and fix missing citations.
          </p>
          <p className="mt-3 text-xs text-slate-500">Uses mock data until BrightLocal/Yext keys are configured.</p>
        </Card>
      ) : (
        <>
          <Card>
            <CardTitle>Health by tier</CardTitle>
            {[1, 2, 3].map((t) => {
              const subset = citations.filter((c) => c.tier === t);
              if (subset.length === 0) return null;
              const ok = subset.filter((c) => c.consistent && c.status === "found").length;
              const pct = Math.round((ok / subset.length) * 100);
              const color = pct >= 80 ? "bg-emerald-500" : pct >= 60 ? "bg-amber-500" : "bg-rose-500";
              return (
                <div key={t} className="mb-4 last:mb-0">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-700">Tier {t} ({subset.length} directories)</span>
                    <span className="font-medium text-slate-900">{pct}%</span>
                  </div>
                  <ProgressBar value={pct} color={color} />
                </div>
              );
            })}
          </Card>

          <Card>
            <CardTitle>Directory details</CardTitle>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200">
                    <th className="py-2 pr-3">Directory</th>
                    <th className="py-2 pr-3">Tier</th>
                    <th className="py-2 pr-3">Authority</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Name / Phone / Site</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {citations.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 pr-3 font-medium text-slate-900">
                        {c.url ? (
                          <a href={c.url} target="_blank" rel="noreferrer" className="hover:text-brand-700">{c.directory}</a>
                        ) : (
                          c.directory
                        )}
                      </td>
                      <td className="py-3 pr-3"><Badge className="bg-slate-100 text-slate-700">Tier {c.tier}</Badge></td>
                      <td className="py-3 pr-3 text-slate-700">{c.authority ?? "—"}</td>
                      <td className="py-3 pr-3"><StatusBadge status={c.status} /></td>
                      <td className="py-3 pr-3 text-xs text-slate-600">
                        {c.status === "missing" ? (
                          <span className="italic text-slate-400">No listing found</span>
                        ) : (
                          <div className="space-y-0.5">
                            <div className="truncate"><span className="text-slate-400">N:</span> {c.napName ?? "—"}</div>
                            <div className="truncate"><span className="text-slate-400">P:</span> {c.napPhone ?? "—"}</div>
                            <div className="truncate"><span className="text-slate-400">W:</span> {c.napWebsite ?? "—"}</div>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "found") {
    return <span className="inline-flex items-center gap-1 text-emerald-700 text-xs font-medium"><CheckCircle2 className="h-3.5 w-3.5" /> Consistent</span>;
  }
  if (status === "inconsistent") {
    return <span className="inline-flex items-center gap-1 text-amber-700 text-xs font-medium"><AlertTriangle className="h-3.5 w-3.5" /> Inconsistent</span>;
  }
  return <span className="inline-flex items-center gap-1 text-rose-700 text-xs font-medium"><CircleX className="h-3.5 w-3.5" /> Missing</span>;
}
