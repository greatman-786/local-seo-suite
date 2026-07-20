import { Card, CardTitle } from "@/components/ui";

const PLANS = [
  {
    name: "Starter",
    price: "$29",
    blurb: "1 location, basic monitoring.",
    features: ["1 business location", "GBP audit", "20 citations scanned", "10 keywords tracked", "50 AI review responses/mo"],
  },
  {
    name: "Professional",
    price: "$79",
    blurb: "Most popular.",
    features: ["3 locations", "Citation scan 50+ sources", "50 keywords + grid tracking", "Unlimited AI review responses", "Weekly reports", "3 competitors"],
    featured: true,
  },
  {
    name: "Agency",
    price: "$199",
    blurb: "Multi-client + white-label.",
    features: ["10 locations", "White-label reports", "200 keywords", "10 competitors", "API access"],
  },
  {
    name: "Enterprise",
    price: "Custom",
    blurb: "Custom infra + SLA.",
    features: ["Unlimited locations", "Dedicated infra", "Custom integrations", "SLA + onboarding"],
  },
];

export default function BillingPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Plans & billing</h1>
      <p className="mt-1 text-sm text-slate-600">Stripe checkout integration is stubbed for the MVP build.</p>

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((p) => (
          <Card key={p.name} className={p.featured ? "ring-2 ring-brand-500" : ""}>
            <div className="flex items-center justify-between">
              <CardTitle>{p.name}</CardTitle>
              {p.featured && <span className="badge bg-brand-100 text-brand-800">Popular</span>}
            </div>
            <div className="text-3xl font-bold text-slate-900">{p.price}<span className="text-sm font-normal text-slate-500">/mo</span></div>
            <p className="mt-1 text-sm text-slate-600">{p.blurb}</p>
            <ul className="mt-3 space-y-1 text-sm text-slate-700">
              {p.features.map((f) => (<li key={f}>· {f}</li>))}
            </ul>
            <button className="btn-primary mt-4 w-full" disabled>Choose plan</button>
          </Card>
        ))}
      </div>
    </div>
  );
}
