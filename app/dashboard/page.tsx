import Link from "next/link";
import { getSelectedBusiness } from "@/lib/current-business";
import { prisma } from "@/lib/prisma";
import { Metric, Card, CardTitle, EmptyState, Badge } from "@/components/ui";
import { ArrowRight, Sparkles, MapPin, Star, Link2 } from "lucide-react";
import { formatNumber } from "@/lib/utils";

export default async function DashboardHome({ searchParams }: { searchParams: { biz?: string } }) {
  const { business, all } = await getSelectedBusiness(searchParams.biz);

  if (!business) {
    return (
      <EmptyState
        title="Welcome to Local SEO Suite"
        description="Add your first business to start auditing, tracking, and optimizing."
        action={<Link href="/dashboard/onboarding" className="btn-primary">Add business</Link>}
      />
    );
  }

  const [latestAudit, keywords, reviews, citations] = await Promise.all([
    prisma.gbpAudit.findFirst({ where: { businessId: business.id }, orderBy: { createdAt: "desc" } }),
    prisma.keyword.findMany({ where: { businessId: business.id, status: "tracking" }, take: 5, orderBy: { opportunityScore: "desc" } }),
    prisma.review.findMany({ where: { businessId: business.id }, take: 5, orderBy: { reviewedAt: "desc" } }),
    prisma.citation.findMany({ where: { businessId: business.id } }),
  ]);

  const trackedCount = await prisma.keyword.count({ where: { businessId: business.id, status: "tracking" } });
  const responseRate = reviews.length === 0 ? 0 : Math.round((reviews.filter((r) => r.responded).length / reviews.length) * 100);
  const avgRating =
    reviews.length === 0
      ? 0
      : Math.round((reviews.reduce((a, r) => a + r.rating, 0) / reviews.length) * 10) / 10;
  const consistentPct = citations.length === 0
    ? 0
    : Math.round((citations.filter((c) => c.status === "found" && c.consistent).length / citations.length) * 100);

  const activity = [
    { title: "New review received", detail: "5★ from Sarah J.", time: "2 hours ago" },
    { title: "Keyword moved to #2", detail: "pizza delivery brooklyn improved yesterday", time: "Yesterday" },
    { title: "GBP audit completed", detail: "Score: 87/100", time: "3 days ago" },
  ];

  const sentiment = {
    positive: reviews.filter((r) => r.rating >= 4).length,
    neutral: reviews.filter((r) => r.rating === 3).length,
    negative: reviews.filter((r) => r.rating <= 2).length,
  };
  const sentimentTotal = sentiment.positive + sentiment.neutral + sentiment.negative || 1;

  return (
    <div className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">Dashboard</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">{business.name} overview</h1>
            <p className="mt-2 text-sm text-slate-600">
              {all.length} location{all.length === 1 ? "" : "s"} · managing your local SEO performance from one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={`/dashboard/keywords?biz=${business.id}`} className="btn-secondary">Run AI keyword research</Link>
            <Link href={`/dashboard/gbp?biz=${business.id}`} className="btn-primary">Run GBP audit</Link>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Total Keywords Tracked" value={formatNumber(trackedCount)} hint="Active keyword set" />
          <Metric label="Avg Local Rank" value="#3.2" hint="Improved" />
          <Metric label="Review Response Rate" value={`${responseRate}%`} hint={responseRate >= 90 ? "Excellent" : "Needs action"} />
          <Metric label="Citation Completeness" value={`${consistentPct}%`} hint={citations.length ? "Directories scanned" : "Run a citation scan"} />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_0.9fr]">
        <div className="grid gap-6">
          <Card>
            <CardTitle>Performance insights</CardTitle>
            <div className="grid gap-6 lg:grid-cols-3">
              <MiniChartCard title="Ranking progress" label="#2 average" />
              <SentimentCard sentiment={sentiment} total={sentimentTotal} />
              <TopKeywordsCard keywords={keywords} />
            </div>
          </Card>

          <Card>
            <CardTitle>Top opportunity keywords</CardTitle>
            {keywords.length === 0 ? (
              <div className="py-6 text-center text-sm text-slate-500">
                No tracked keywords yet. <Link href={`/dashboard/keywords?biz=${business.id}`} className="text-brand-700 font-medium">Run keyword research →</Link>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {keywords.map((k) => (
                  <li key={k.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">{k.phrase}</div>
                      <div className="mt-1 text-xs text-slate-500">Volume {formatNumber(k.searchVolume)} · Difficulty {k.difficulty ?? "—"} · {k.intent}</div>
                    </div>
                    <Badge className="bg-emerald-100 text-emerald-800">Score {k.opportunityScore}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardTitle>Quick actions</CardTitle>
            <div className="grid gap-3">
              <ActionLink href={`/dashboard/gbp?biz=${business.id}`} icon={<MapPin className="h-5 w-5" />} label="Run GBP Audit" />
              <ActionLink href={`/dashboard/reviews?biz=${business.id}`} icon={<Sparkles className="h-5 w-5" />} label="Generate Review Responses" />
              <ActionLink href={`/dashboard/keywords?biz=${business.id}`} icon={<SearchIcon />} label="Find New Keywords" />
              <ActionLink href={`/dashboard/citations?biz=${business.id}`} icon={<Link2 className="h-5 w-5" />} label="Check Citations" />
            </div>
          </Card>

          <Card>
            <CardTitle>Recent activity</CardTitle>
            <div className="space-y-4">
              {activity.map((item) => (
                <div key={item.title} className="rounded-[1.25rem] border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3 text-sm text-slate-700">
                    <span className="font-semibold text-slate-900">{item.title}</span>
                    <span>{item.time}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{item.detail}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MiniChartCard({ title, label }: { title: string; label: string }) {
  return (
    <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-5">
      <p className="text-sm font-medium text-slate-600">{title}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900">{label}</p>
      <div className="mt-5 h-24 overflow-hidden rounded-[1rem] bg-white p-3 shadow-sm">
        <div className="relative h-full w-full">
          <div className="absolute bottom-0 left-2 h-10 w-2 rounded-full bg-brand-600" />
          <div className="absolute bottom-6 left-14 h-16 w-2 rounded-full bg-brand-400" />
          <div className="absolute bottom-3 left-28 h-12 w-2 rounded-full bg-slate-300" />
          <div className="absolute bottom-8 left-40 h-18 w-2 rounded-full bg-brand-300" />
          <div className="absolute bottom-5 left-52 h-14 w-2 rounded-full bg-slate-400" />
        </div>
      </div>
    </div>
  );
}

function SentimentCard({ sentiment, total }: { sentiment: { positive: number; neutral: number; negative: number }; total: number }) {
  const positivePct = Math.round((sentiment.positive / total) * 100);
  const neutralPct = Math.round((sentiment.neutral / total) * 100);
  const negativePct = Math.max(0, 100 - positivePct - neutralPct);

  return (
    <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-5">
      <div className="flex items-center justify-between text-sm font-medium text-slate-600">Review sentiment <span>{total} reviews</span></div>
      <div className="mt-4 overflow-hidden rounded-3xl bg-slate-200 p-1">
        <div className="flex h-3 rounded-3xl overflow-hidden">
          <div className="bg-emerald-500" style={{ width: `${positivePct}%` }} />
          <div className="bg-amber-400" style={{ width: `${neutralPct}%` }} />
          <div className="bg-rose-500" style={{ width: `${negativePct}%` }} />
        </div>
      </div>
      <div className="mt-4 grid gap-2 text-sm text-slate-600">
        <div className="flex items-center justify-between"><span>Positive</span><span>{positivePct}%</span></div>
        <div className="flex items-center justify-between"><span>Neutral</span><span>{neutralPct}%</span></div>
        <div className="flex items-center justify-between"><span>Negative</span><span>{negativePct}%</span></div>
      </div>
    </div>
  );
}

function TopKeywordsCard({ keywords }: { keywords: Array<{ id: string; phrase: string; opportunityScore: number | null }> }) {
  const data = keywords.slice(0, 4);
  return (
    <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-5">
      <div className="text-sm font-medium text-slate-600">Top performing keywords</div>
      <div className="mt-4 space-y-4">
        {data.map((keyword) => (
          <div key={keyword.id}>
            <div className="flex items-center justify-between text-sm font-semibold text-slate-900">{keyword.phrase}</div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-white shadow-inner">
              <div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.min(100, keyword.opportunityScore ?? 0)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ActionLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-[1rem] border border-slate-200 bg-white px-4 py-4 text-sm font-medium text-slate-900 transition hover:border-brand-200 hover:shadow-sm">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">{icon}</span>
      {label}
    </Link>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 21l-4.35-4.35" /><circle cx="10" cy="10" r="6" /></svg>
  );
}
