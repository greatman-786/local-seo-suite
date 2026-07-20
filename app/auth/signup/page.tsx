import Link from "next/link";
import { redirect } from "next/navigation";
import { signupAction } from "./actions";
import { getCurrentUser } from "@/lib/session";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="card card-pad w-full max-w-md">
        <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
        <p className="mt-1 text-sm text-slate-600">14-day trial. No credit card required.</p>

        {searchParams.error && (
          <div className="mt-4 rounded-md bg-rose-50 border border-rose-200 px-3 py-2 text-sm text-rose-800">
            {searchParams.error === "exists"
              ? "An account with this email already exists."
              : searchParams.error === "short"
              ? "Password must be at least 8 characters."
              : "Please fill out all fields."}
          </div>
        )}

        <form action={signupAction} className="mt-6 space-y-4">
          <div>
            <label className="label" htmlFor="name">Name</label>
            <input id="name" name="name" type="text" required className="input" />
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required className="input" autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="password">Password (min 8 chars)</label>
            <input id="password" name="password" type="password" required minLength={8} className="input" autoComplete="new-password" />
          </div>
          <button type="submit" className="btn-primary w-full">Create account</button>
        </form>

        <p className="mt-4 text-sm text-slate-600 text-center">
          Already have an account? <Link href="/auth/login" className="text-brand-700 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
