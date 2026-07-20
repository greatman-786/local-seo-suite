import { requireUser } from "@/lib/session";
import { Card, CardTitle, Badge } from "@/components/ui";
import { Settings, ShieldCheck, Zap, HelpCircle } from "lucide-react";
import Link from "next/link";

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <div className="space-y-6">
      <Card className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 flex items-center gap-2">
              <Settings className="h-6 w-6 text-brand-600" /> Settings
            </h1>
            <p className="mt-2 text-sm text-slate-600">Manage your account, integrations, and platform preferences.</p>
          </div>
          <Link href="/dashboard" className="btn-secondary">
            Back to dashboard
          </Link>
        </div>
      </Card>

      <Card>
        <CardTitle>Account</CardTitle>
        <div className="grid gap-4 md:grid-cols-3 text-sm">
          <div className="rounded-[1rem] bg-slate-50 p-4">
            <dt className="text-xs uppercase tracking-[0.18em] text-slate-500">Name</dt>
            <dd className="mt-2 text-slate-900 font-medium">{user.name ?? "—"}</dd>
          </div>
          <div className="rounded-[1rem] bg-slate-50 p-4">
            <dt className="text-xs uppercase tracking-[0.18em] text-slate-500">Email</dt>
            <dd className="mt-2 text-slate-900 font-medium">{user.email}</dd>
          </div>
          <div className="rounded-[1rem] bg-slate-50 p-4">
            <dt className="text-xs uppercase tracking-[0.18em] text-slate-500">Role</dt>
            <dd className="mt-2 text-slate-900 font-medium capitalize">{user.role}</dd>
          </div>
        </div>
        <div className="mt-4">
          <Link href="/auth/logout" className="btn-secondary">Sign out</Link>
        </div>
      </Card>

      <Card>
        <CardTitle>API integrations</CardTitle>
        <ul className="space-y-3 text-sm">
          <IntegrationRow name="Anthropic Claude API" envKey="ANTHROPIC_API_KEY" required />
          <IntegrationRow name="Google Places / GBP API" envKey="GOOGLE_PLACES_API_KEY" />
          <IntegrationRow name="Google Search Console" envKey="GOOGLE_SEARCH_CONSOLE_KEY" />
          <IntegrationRow name="Yelp Fusion API" envKey="YELP_API_KEY" />
          <IntegrationRow name="Stripe" envKey="STRIPE_SECRET_KEY" />
        </ul>
        <p className="mt-4 text-xs text-slate-500">
          Set credentials in <code className="rounded bg-slate-100 px-1">.env</code>. The platform falls back to mock data where keys are missing.
        </p>
      </Card>

      <Card>
        <CardTitle>Platform maintenance</CardTitle>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[1rem] bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-900 font-semibold"><ShieldCheck className="h-4 w-4 text-brand-600" /> Security</div>
            <p className="mt-2 text-sm text-slate-600">Your session and key settings are managed securely on the server.</p>
          </div>
          <div className="rounded-[1rem] bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-900 font-semibold"><Zap className="h-4 w-4 text-brand-600" /> Performance</div>
            <p className="mt-2 text-sm text-slate-600">AI workflows and scans are optimized to keep your dashboard responsive.</p>
          </div>
          <div className="rounded-[1rem] bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-900 font-semibold"><HelpCircle className="h-4 w-4 text-brand-600" /> Support</div>
            <p className="mt-2 text-sm text-slate-600">Need help? Reach out via the support link in the app footer.</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

function IntegrationRow({ name, envKey, required }: { name: string; envKey: string; required?: boolean }) {
  const value = process.env[envKey];
  const connected = !!value;
  return (
    <li className="flex flex-col gap-3 rounded-[1rem] border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="font-medium text-slate-900">{name}</div>
        <div className="mt-1 text-xs text-slate-500"><code>{envKey}</code></div>
      </div>
      <div>
        {connected ? (
          <Badge className="bg-emerald-100 text-emerald-800">Connected</Badge>
        ) : required ? (
          <Badge className="bg-rose-100 text-rose-800">Required — missing</Badge>
        ) : (
          <Badge className="bg-slate-100 text-slate-700">Using mock data</Badge>
        )}
      </div>
    </li>
  );
}
