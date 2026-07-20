import Link from "next/link";
import { redirect } from "next/navigation";
import { loginAction } from "./actions";
import { getCurrentUser } from "@/lib/session";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="card card-pad w-full max-w-md">
        <h1 className="text-2xl font-bold text-slate-900">Sign in</h1>
        <p className="mt-1 text-sm text-slate-600">Welcome back. Sign in to your Local SEO Suite account.</p>

        {searchParams.error && (
          <div className="mt-4 rounded-md bg-rose-50 border border-rose-200 px-3 py-2 text-sm text-rose-800">
            {searchParams.error === "invalid"
              ? "Invalid email or password."
              : "Something went wrong. Please try again."}
          </div>
        )}

        <form action={loginAction} className="mt-6 space-y-4">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required className="input" autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" name="password" type="password" required className="input" autoComplete="current-password" />
          </div>
          <button type="submit" className="btn-primary w-full">Sign in</button>
        </form>

        <p className="mt-4 text-sm text-slate-600 text-center">
          No account? <Link href="/auth/signup" className="text-brand-700 font-medium">Sign up</Link>
        </p>
        <p className="mt-2 text-xs text-slate-500 text-center">
          Demo account: <span className="font-mono">demo@local.test</span> / <span className="font-mono">demodemo</span>
        </p>
      </div>
    </div>
  );
}
