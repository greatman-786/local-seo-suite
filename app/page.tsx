import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";
import { Sparkles, MapPin, Star, Link2, BarChart3, Globe, ShieldCheck, ChevronRight } from "lucide-react";

const features = [
  { icon: Sparkles, title: "AI Keyword Research", body: "Intelligent short-tail vs long-tail recommendations with opportunity scoring." },
  { icon: MapPin, title: "GBP Audit & Optimization", body: "100+ point checklist with scored recommendations for your business profile." },
  { icon: Star, title: "AI Review Responses", body: "Three tone-controlled reply drafts per review in seconds." },
  { icon: Link2, title: "Citation Management", body: "Track 100+ directories automatically and fix NAP inconsistencies." },
  { icon: Globe, title: "Competitor Analysis", body: "See what local competitors are ranking for and where you can win." },
  { icon: BarChart3, title: "Rankings Tracking", body: "Monitor Google Maps and local pack positions over time." },
];

const steps = [
  { title: "Enter Your Business Details", body: "City, category, competitors, and market footprint to personalize AI recommendations." },
  { title: "AI Analyzes Your Market", body: "Finds opportunities, gaps, quick wins, and the best local phrases to rank for." },
  { title: "Implement & Track Results", body: "Get recommendations, track rankings, and measure growth across local channels." },
];

const pricing = [
  { name: "Starter", price: "$49/mo", description: "1 business, 50 keywords, basic reports", plan: "starter" },
  { name: "Growth", price: "$99/mo", description: "5 businesses, 500 keywords, competitor tracking", plan: "growth" },
  { name: "Agency", price: "$199/mo", description: "Unlimited businesses, white-label, API access", plan: "agency" },
];

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-3xl bg-brand-600 text-white text-lg font-bold">L</div>
            <div>
              <p className="text-base font-semibold">Local SEO Suite</p>
              <p className="text-xs text-slate-500">AI local search platform</p>
            </div>
          </Link>
          <nav className="flex items-center gap-3">
            <Link href="/auth/login" className="btn-ghost">Sign in</Link>
            <Link href="/auth/signup" className="btn-primary">Start Free Trial</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12 lg:py-16">
        <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 shadow-sm ring-1 ring-brand-100">
              <Sparkles className="h-4 w-4" /> AI-Powered Local SEO Platform
            </div>
            <div className="space-y-5">
              <h1 className="section-title text-slate-950">Dominate Your Local Market with AI-Driven SEO</h1>
              <p className="section-subtitle">
                Smart keyword research, automated GBP optimization, and AI-powered review responses. Built for local businesses that want to win.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/auth/signup" className="btn-primary">Start Free Trial</Link>
              <Link href="/dashboard" className="btn-secondary">See Live Demo</Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <MetricCard label="Trusted by local brands" value="100+" />
              <MetricCard label="AI-backed recommendations" value="100k+" />
              <MetricCard label="Review responses generated" value="54k+" />
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[1.5rem] bg-slate-950 p-6 text-slate-100 shadow-soft">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(79,70,229,0.25),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(99,102,241,0.2),_transparent_40%)] pointer-events-none" />
            <div className="relative flex items-center justify-between border-b border-slate-700 pb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Local market pulse</p>
                <p className="mt-2 text-xl font-semibold">Brooklyn pizza delivery</p>
              </div>
              <div className="rounded-2xl bg-slate-800 px-3 py-2 text-xs text-slate-300">Live</div>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <StatBadge label="Rankings" value="#2" sub="up 12%" />
              <StatBadge label="Reviews" value="4.8★" sub="94% response" />
              <StatBadge label="Citations" value="78%" sub="consistency" />
              <StatBadge label="Opportunities" value="32" sub="quick wins" />
            </div>
            <div className="mt-6 rounded-3xl bg-slate-900/90 p-4">
              <div className="mb-3 flex items-center justify-between text-sm text-slate-400">
                <span>Ranking progress</span>
                <span className="text-slate-100">30d</span>
              </div>
              <div className="relative h-40 overflow-hidden rounded-3xl bg-slate-900">
                <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(79,70,229,.08),transparent_70%)]" />
                <div className="absolute left-0 bottom-0 h-3 w-10 rounded-full bg-brand-500 shadow-lg" style={{ left: '4%' }} />
                <div className="absolute left-[18%] bottom-10 h-3 w-8 rounded-full bg-brand-300" />
                <div className="absolute left-[33%] bottom-16 h-3 w-12 rounded-full bg-slate-400" />
                <div className="absolute left-[48%] bottom-8 h-3 w-9 rounded-full bg-slate-300" />
                <div className="absolute left-[68%] bottom-20 h-3 w-11 rounded-full bg-brand-400" />
                <div className="absolute left-[84%] bottom-12 h-3 w-8 rounded-full bg-brand-200" />
              </div>
            </div>
          </div>
        </section>

        <section className="mt-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">Product</p>
              <h2 className="mt-2 text-3xl font-semibold text-slate-900">Everything your local SEO team needs</h2>
            </div>
            <p className="max-w-2xl text-sm text-slate-600">Powerful automation, actionable dashboards, and enterprise-grade process design built for local search.</p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <FeatureCard key={feature.title} title={feature.title} body={feature.body} Icon={feature.icon} />
            ))}
          </div>
        </section>

        <section className="mt-16 bg-slate-950 rounded-[1.5rem] p-8 text-slate-100 shadow-soft">
          <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
            <div className="lg:col-span-1">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-300">How it works</p>
              <h2 className="mt-3 text-3xl font-semibold">Three steps to local SEO confidence</h2>
              <p className="mt-3 text-sm text-slate-300">From onboarding to action to results, the platform streamlines every step for local businesses.</p>
            </div>
            <div className="lg:col-span-2 grid gap-4">{steps.map((step, index) => (<HowStep key={step.title} step={step} index={index + 1} />))}</div>
          </div>
        </section>

        <section className="mt-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">Pricing</p>
              <h2 className="mt-2 text-3xl font-semibold text-slate-900">Plans built for solo operators and agencies</h2>
            </div>
            <p className="max-w-xl text-sm text-slate-600">Simple, transparent pricing with the features you need to manage local SEO at scale.</p>
          </div>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {pricing.map((plan) => (<PricingCard key={plan.name} plan={plan} />))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
        Local SEO Suite — Built for local search teams and agencies.
      </footer>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1rem] border border-slate-200 bg-white p-5 text-center shadow-sm">
      <p className="text-sm uppercase tracking-[0.24em] text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function StatBadge({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-3xl border border-slate-700/90 bg-slate-900/95 px-4 py-3 text-sm shadow-xl shadow-slate-950/10">
      <div className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</div>
      <div className="mt-2 flex items-end justify-between gap-4 text-3xl font-semibold text-white">
        <span>{value}</span>
        <span className="text-base text-slate-400">{sub}</span>
      </div>
    </div>
  );
}

function FeatureCard({ title, body, Icon }: { title: string; body: string; Icon: typeof Sparkles }) {
  return (
    <div className="card card-pad hover:-translate-y-1 transition-transform duration-200">
      <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 shadow-sm">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-5 text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-slate-600">{body}</p>
    </div>
  );
}

function HowStep({ step, index }: { step: { title: string; body: string }; index: number }) {
  return (
    <div className="rounded-[1.25rem] border border-slate-800/80 bg-slate-900/95 p-6 shadow-lg shadow-slate-950/10">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 text-white font-semibold">{index}</div>
      <h3 className="mt-4 text-xl font-semibold text-white">{step.title}</h3>
      <p className="mt-3 text-sm leading-6 text-slate-300">{step.body}</p>
    </div>
  );
}

function PricingCard({ plan }: { plan: { name: string; price: string; description: string; plan: string } }) {
  return (
    <div className="card card-pad flex flex-col justify-between space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">{plan.name}</p>
        <p className="mt-4 text-4xl font-semibold text-slate-900">{plan.price}</p>
        <p className="mt-3 text-sm text-slate-600">{plan.description}</p>
      </div>
      <Link href="/auth/signup" className="btn-primary w-full text-center">Choose {plan.name}</Link>
    </div>
  );
}
