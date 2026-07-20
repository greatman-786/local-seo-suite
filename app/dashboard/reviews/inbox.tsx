"use client";

import { useMemo, useState } from "react";
import type { Review } from "@prisma/client";
import { Card, CardTitle, Badge, Metric } from "@/components/ui";
import { Sparkles, Loader2, Check, MessageSquare, Star } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "professional" | "friendly" | "apologetic" | "grateful" | "solutions-focused";

export function ReviewInbox({ businessName, reviews }: { businessName: string; reviews: Review[] }) {
  const [selected, setSelected] = useState<Review | null>(reviews[0] ?? null);
  const [list, setList] = useState(reviews);

  const stats = useMemo(() => computeStats(list), [list]);

  function onUpdated(updated: Review) {
    setList((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    setSelected(updated);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">Reviews</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900 flex items-center gap-3">
              <Star className="h-6 w-6 text-amber-500" /> AI Review Response Generator
            </h1>
            <p className="mt-2 text-sm text-slate-600">{businessName}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="btn-secondary">View review feed</button>
            <button className="btn-primary">Generate response</button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Metric label="Total reviews" value={stats.total} />
        <Metric label="Average rating" value={`${stats.avg.toFixed(1)}★`} />
        <Metric label="Response rate" value={`${stats.responseRate}%`} />
        <Metric label="Needs reply" value={stats.unresponded} hint="Across all platforms" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.75fr]">
        <Card className="!p-0 overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4 bg-slate-50 font-semibold text-slate-900">
            Inbox <span className="text-sm font-normal text-slate-500">({list.length})</span>
          </div>
          <ul className="max-h-[70vh] overflow-y-auto divide-y divide-slate-100">
            {list.length === 0 ? (
              <li className="p-6 text-center text-sm text-slate-500">No reviews yet.</li>
            ) : (
              list.map((r) => (
                <li key={r.id}>
                  <button
                    onClick={() => setSelected(r)}
                    className={cn(
                      "block w-full px-5 py-4 text-left transition hover:bg-slate-50",
                      selected?.id === r.id && "bg-brand-50"
                    )}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{r.authorName}</p>
                        <p className="mt-2 text-sm text-slate-600 line-clamp-2">{r.text}</p>
                      </div>
                      <div className="text-sm font-semibold text-amber-500">{"★".repeat(r.rating)}</div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <Badge className="bg-slate-100 text-slate-700 capitalize">{r.platform}</Badge>
                      <span>{new Date(r.reviewedAt).toLocaleDateString()}</span>
                      {r.responded ? (
                        <Badge className="bg-emerald-100 text-emerald-800">Responded</Badge>
                      ) : (
                        <Badge className="bg-amber-100 text-amber-800">Needs reply</Badge>
                      )}
                    </div>
                  </button>
                </li>
              ))
            )}
          </ul>
        </Card>

        <div>
          {selected ? <ReviewDetail review={selected} onUpdated={onUpdated} /> : <Card><CardTitle>Select a review to respond</CardTitle></Card>}
        </div>
      </div>
    </div>
  );
}

function ReviewDetail({ review, onUpdated }: { review: Review; onUpdated: (r: Review) => void }) {
  const [tone, setTone] = useState<Tone>(review.rating >= 4 ? "grateful" : "apologetic");
  const [options, setOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [edit, setEdit] = useState(review.responseText ?? "");
  const [saving, setSaving] = useState(false);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/reviews/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId: review.id, tone }),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j.error ?? `Request failed (${r.status})`);
      }
      const j = await r.json();
      setOptions(j.responses ?? []);
      if (j.responses?.[0] && !edit) setEdit(j.responses[0]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate");
    } finally {
      setLoading(false);
    }
  }

  async function save() {
    if (!edit.trim()) return;
    setSaving(true);
    try {
      const r = await fetch("/api/reviews/save-response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId: review.id, text: edit }),
      });
      if (r.ok) {
        onUpdated({ ...review, responded: true, responseText: edit });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="text-xl font-semibold text-slate-900">{review.authorName}</span>
            <Badge className="bg-slate-100 text-slate-700 capitalize">{review.platform}</Badge>
          </div>
          <div className="mt-2 text-sm text-amber-500">{"★".repeat(review.rating)}</div>
          <div className="mt-2 text-xs text-slate-500">{new Date(review.reviewedAt).toLocaleDateString()}</div>
        </div>
      </div>

      <div className="mt-6 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
        {review.text}
      </div>

      <div className="mt-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Sparkles className="h-4 w-4 text-brand-600" /> AI response drafts
          </div>
          <div className="flex flex-wrap gap-3">
            <select value={tone} onChange={(e) => setTone(e.target.value as Tone)} className="input w-full max-w-xs">
              <option value="professional">Professional</option>
              <option value="friendly">Friendly</option>
              <option value="grateful">Grateful</option>
              <option value="apologetic">Apologetic</option>
              <option value="solutions-focused">Solutions-focused</option>
            </select>
            <button onClick={generate} disabled={loading} className="btn-primary">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Generate 3 options
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-[1.25rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
        )}

        {options.length > 0 && (
          <div className="grid gap-3 md:grid-cols-3">
            {options.map((opt, i) => (
              <div key={i} className="rounded-[1.25rem] border border-slate-200 bg-white p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Option {i + 1}</div>
                <p className="mt-3 text-sm text-slate-700 whitespace-pre-wrap">{opt}</p>
                <button onClick={() => setEdit(opt)} className="btn-secondary mt-4 w-full text-xs">
                  Use this option
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-3">
          <label className="label">Your response</label>
          <textarea
            value={edit}
            onChange={(e) => setEdit(e.target.value)}
            rows={5}
            className="input"
            placeholder="Draft your reply, or generate AI options above."
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
            {review.responded && (
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                <Check className="h-4 w-4" /> Saved response
              </div>
            )}
            <button onClick={save} disabled={saving || !edit.trim()} className="btn-primary">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Save response
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}

function computeStats(reviews: Review[]) {
  const total = reviews.length;
  const avg = total === 0 ? 0 : reviews.reduce((a, r) => a + r.rating, 0) / total;
  const responded = reviews.filter((r) => r.responded).length;
  return {
    total,
    avg,
    responseRate: total === 0 ? 0 : Math.round((responded / total) * 100),
    unresponded: total - responded,
  };
}
