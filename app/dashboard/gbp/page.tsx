import Link from "next/link";
import { getSelectedBusiness } from "@/lib/current-business";
import { prisma } from "@/lib/prisma";
import { Card, CardTitle, EmptyState, Metric, ProgressBar, Badge } from "@/components/ui";
import { runGbpAuditAction } from "./actions";
import { MapPin, AlertTriangle, AlertCircle, Info, RefreshCw } from "lucide-react";

export default async function GbpPage({ searchParams }: { searchParams: { biz?: string } }) {
  const { business } = await getSelectedBusiness(searchParams.biz);
  if (!business) {
    return (
      <EmptyState
        title="Add a business first"
        description="GBP audits run against a business profile."
        action={<Link href="/dashboard/onboarding" className="btn-primary">Add business</Link>}
      />
    );
  }

  const audit = await prisma.gbpAudit.findFirst({
    where: { businessId: business.id },
    orderBy: { createdAt: "desc" },
  });

  type Finding = { severity: "high" | "medium" | "low"; area: string; message: string; recommendation: string };
  const findings: Finding[] = audit ? (JSON.parse(audit.findingsJson) as Finding[]) : [];

  const score = audit?.completenessScore ?? 0;
  const grade = score >= 90 ? "A" : score >= 75 ? "B+" : score >= 60 ? "C+" : "Needs work";
  const gradeLabel = score >= 90 ? "Excellent" : score >= 75 ? "Good, room for improvement" : score >= 60 ? "Fair" : "Action required";

  return (
    <div className="space-y-6">
      <Card className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900 flex items-center gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-3xl bg-brand-50 text-brand-700">
                <MapPin className="h-5 w-5" />
              </span>
              Google Business Profile Audit
            </h1>
            <p className="mt-2 text-sm text-slate-600">{business.name} · {business.city ?? "—"}, {business.region ?? "—"}</p>
          </div>
          <form action={runGbpAuditAction} className="flex flex-wrap items-center gap-3">
            <input type="hidden" name="businessId" value={business.id} />
            <button type="submit" className="btn-primary inline-flex items-center gap-2">
              <RefreshCw className="h-4 w-4" /> {audit ? "Re-run audit" : "Run audit"}
            </button>
          </form>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Audit score" value={`${score}%`} hint={gradeLabel} />
          <Metric label="Grade" value={grade} hint={audit ? `${score}% score` : "No audit yet"} />
          <Metric label="Last scan" value={audit ? new Date(audit.createdAt).toLocaleDateString() : "Never"} />
          <Metric label="Findings" value={`${findings.length}`} hint={findings.length ? `${findings.length} recommendations` : "Clean profile"} />
        </div>
      </Card>

      {!audit ? (
        <Card className="rounded-[1.5rem] border-slate-200 bg-slate-50 p-8 text-slate-700">
          <div className="flex flex-col items-center gap-4 text-center">
            <MapPin className="h-12 w-12 rounded-3xl bg-brand-50 p-3 text-brand-700" />
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Start your first audit</h2>
              <p className="mt-2 max-w-xl text-sm text-slate-600">
                Discover missing profile details, review weaknesses, and opportunities to boost your GBP visibility.
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <>
          <Card>
            <CardTitle>Category breakdown</CardTitle>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[
                { title: "Business Information", score: audit?.completenessScore ?? 0 },
                { title: "Photos & Media", score: audit?.photosScore ?? 0 },
                { title: "Categories & Attributes", score: audit?.attributesScore ?? 0 },
                { title: "Posts & Updates", score: audit?.postsScore ?? 0 },
                { title: "Q&A section", score: audit?.qaScore ?? 0 },
                { title: "Reviews & ratings", score: audit?.reviewsScore ?? 0 },
              ].map((item) => (
                <div key={item.title} className="rounded-[1.25rem] border border-slate-200 bg-slate-50 p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{item.title}</p>
                      <p className="mt-1 text-xs text-slate-500">Detailed checklist available below</p>
                    </div>
                    <Badge className={item.score >= 80 ? "bg-emerald-100 text-emerald-800" : item.score >= 60 ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800"}>
                      {item.score}%
                    </Badge>
                  </div>
                  <div className="mt-4"><ProgressBar value={item.score} color={item.score >= 80 ? "bg-emerald-500" : item.score >= 60 ? "bg-amber-500" : "bg-rose-500"} /></div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardTitle>Findings & recommendations</CardTitle>
            {findings.length === 0 ? (
              <div className="rounded-[1.25rem] border border-slate-200 bg-slate-50 p-6 text-slate-600">No issues found. Your GBP profile looks healthy.</div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {findings.map((f, i) => (
                  <li key={i} className="py-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-center gap-3">
                        <SeverityIcon sev={f.severity} />
                        <div>
                          <p className="font-semibold text-slate-900">{f.area}</p>
                          <p className="text-sm text-slate-600">{f.message}</p>
                        </div>
                      </div>
                      <Badge className={severityClass(f.severity)}>{f.severity}</Badge>
                    </div>
                    <div className="mt-4 rounded-[1.25rem] bg-slate-50 p-4 text-sm text-slate-700">
                      <p className="font-medium text-slate-900">Why this matters</p>
                      <p className="mt-2">{f.recommendation}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

function SeverityIcon({ sev }: { sev: "high" | "medium" | "low" }) {
  if (sev === "high") return <AlertCircle className="h-5 w-5 text-rose-600" />;
  if (sev === "medium") return <AlertTriangle className="h-5 w-5 text-amber-600" />;
  return <Info className="h-5 w-5 text-slate-500" />;
}

function severityClass(sev: "high" | "medium" | "low") {
  if (sev === "high") return "bg-rose-100 text-rose-800";
  if (sev === "medium") return "bg-amber-100 text-amber-800";
  return "bg-slate-100 text-slate-700";
}
