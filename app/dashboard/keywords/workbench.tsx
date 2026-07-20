"use client";

import { useState, useTransition } from "react";
import { Sparkles, Plus, Check, MessageCircle, Loader2, Send } from "lucide-react";
import type { Keyword } from "@prisma/client";
import { Card, CardTitle, Badge, ProgressBar, Metric } from "@/components/ui";
import type { KeywordResearchResult, SuggestedKeyword } from "@/lib/keyword-ai";
import { cn, difficultyColor, formatNumber, tierColor, tierLabel } from "@/lib/utils";

type Props = {
  businessId: string;
  businessName: string;
  businessSummary: string;
  initialTracked: Keyword[];
  initialStrategy: KeywordResearchResult | null;
};

type ChatMsg = { role: "user" | "assistant"; content: string };

export function KeywordWorkbench({ businessId, businessName, businessSummary, initialTracked, initialStrategy }: Props) {
  const [strategy, setStrategy] = useState<KeywordResearchResult | null>(initialStrategy);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tracked, setTracked] = useState<Keyword[]>(initialTracked);
  const [competition, setCompetition] = useState<"low" | "medium" | "high">("medium");
  const [tab, setTab] = useState<"suggestions" | "tracked" | "strategy" | "chat">("suggestions");
  const [_, startTransition] = useTransition();
  const totalTracked = tracked.length;
  const totalSuggested = strategy?.keywords.length ?? 0;
  const competitionLabel = competition === "low" ? "Low" : competition === "medium" ? "Medium" : "High";

  async function runResearch() {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/keywords/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId, competitionLevel: competition }),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j.error ?? `Request failed (${r.status})`);
      }
      const data = (await r.json()) as KeywordResearchResult;
      setStrategy(data);
      setTab("suggestions");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to run research");
    } finally {
      setLoading(false);
    }
  }

  const trackedPhrases = new Set(tracked.map((k) => k.phrase.toLowerCase()));

  async function trackOne(k: SuggestedKeyword) {
    const r = await fetch("/api/keywords/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessId, keywords: [k] }),
    });
    if (!r.ok) return;
    startTransition(() => {
      setTracked((prev) => [
        ...prev,
        {
          id: Math.random().toString(36).slice(2),
          businessId,
          phrase: k.phrase,
          type: k.type,
          intent: k.intent,
          searchVolume: k.searchVolume,
          difficulty: k.difficulty,
          cpc: k.cpc,
          opportunityScore: k.opportunityScore,
          tier: k.tier,
          reasoning: k.reasoning,
          status: "tracking",
          source: "ai",
          createdAt: new Date(),
        } as unknown as Keyword,
      ]);
    });
  }

  async function trackAllTier(tier: number) {
    if (!strategy) return;
    const picks = strategy.keywords.filter((k) => k.tier === tier && !trackedPhrases.has(k.phrase.toLowerCase()));
    if (picks.length === 0) return;
    const r = await fetch("/api/keywords/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessId, keywords: picks }),
    });
    if (!r.ok) return;
    setTracked((prev) => [
      ...prev,
      ...picks.map((k) => ({
        id: Math.random().toString(36).slice(2),
        businessId,
        phrase: k.phrase,
        type: k.type,
        intent: k.intent,
        searchVolume: k.searchVolume,
        difficulty: k.difficulty,
        cpc: k.cpc,
        opportunityScore: k.opportunityScore,
        tier: k.tier,
        reasoning: k.reasoning,
        status: "tracking",
        source: "ai",
        createdAt: new Date(),
      })) as unknown as Keyword[],
    ]);
  }

  return (
    <div className="space-y-6">
      <Card className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-brand-600" /> AI Keyword Research
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {businessName} · {businessSummary}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={competition}
              onChange={(e) => setCompetition(e.target.value as "low" | "medium" | "high")}
              className="input w-44"
            >
              <option value="low">Low competition area</option>
              <option value="medium">Medium competition</option>
              <option value="high">High competition</option>
            </select>
            <button onClick={runResearch} disabled={loading} className="btn-primary">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {strategy ? "Re-run research" : "Run research"}
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Metric label="Tracked keywords" value={totalTracked} />
          <Metric label="AI suggestions" value={totalSuggested} />
          <Metric label="Competition" value={competitionLabel} />
        </div>
      </Card>

      {error && (
        <div className="mt-4 rounded-md bg-rose-50 border border-rose-200 px-3 py-2 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading && !strategy && (
        <Card className="mt-6">
          <div className="flex items-center gap-3 text-slate-600">
            <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
            <span>Analyzing your business and researching keywords…</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">This typically takes 10-30 seconds.</p>
        </Card>
      )}

      {!strategy && !loading && tracked.length === 0 && (
        <Card className="mt-6 text-center py-12">
          <Sparkles className="h-10 w-10 text-brand-600 mx-auto" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">Get your personalized keyword strategy</h2>
          <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
            We'll analyze your business type, location, competition level, and authority — then recommend the
            right mix of short-tail vs long-tail keywords with reasoning, search volumes, and a phased rollout plan.
          </p>
        </Card>
      )}

      {(strategy || tracked.length > 0) && (
        <>
          <div className="mt-6 flex gap-1 border-b border-slate-200">
            <Tab id="suggestions" cur={tab} set={setTab} count={strategy?.keywords.length ?? 0}>Suggestions</Tab>
            <Tab id="tracked" cur={tab} set={setTab} count={tracked.length}>Tracked</Tab>
            <Tab id="strategy" cur={tab} set={setTab}>Strategy</Tab>
            <Tab id="chat" cur={tab} set={setTab}>
              <span className="inline-flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" /> AI Assistant</span>
            </Tab>
          </div>

          <div className="mt-4">
            {tab === "suggestions" && strategy && (
              <SuggestionsTab
                strategy={strategy}
                trackedPhrases={trackedPhrases}
                onTrack={trackOne}
                onTrackTier={trackAllTier}
              />
            )}
            {tab === "tracked" && (
              <TrackedTab tracked={tracked} />
            )}
            {tab === "strategy" && strategy && (
              <StrategyTab strategy={strategy} />
            )}
            {tab === "chat" && (
              <ChatTab businessId={businessId} />
            )}
            {tab === "suggestions" && !strategy && (
              <Card>Run research to see AI suggestions.</Card>
            )}
            {tab === "strategy" && !strategy && (
              <Card>Run research to see your phased strategy.</Card>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Tab({
  id,
  cur,
  set,
  count,
  children,
}: {
  id: "suggestions" | "tracked" | "strategy" | "chat";
  cur: string;
  set: (t: "suggestions" | "tracked" | "strategy" | "chat") => void;
  count?: number;
  children: React.ReactNode;
}) {
  const active = cur === id;
  return (
    <button
      onClick={() => set(id)}
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition",
        active
          ? "bg-brand-600 text-white shadow-sm"
          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
      )}
    >
      {children}
      {typeof count === "number" && (
        <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-700 shadow-sm">{count}</span>
      )}
    </button>
  );
}

function SuggestionsTab({
  strategy,
  trackedPhrases,
  onTrack,
  onTrackTier,
}: {
  strategy: KeywordResearchResult;
  trackedPhrases: Set<string>;
  onTrack: (k: SuggestedKeyword) => void;
  onTrackTier: (tier: number) => void;
}) {
  const tiers: Array<{ tier: 1 | 2 | 3 | 4; title: string; desc: string }> = [
    { tier: 1, title: "Tier 1 — Quick Wins", desc: "Low difficulty, achievable in 1-3 months" },
    { tier: 2, title: "Tier 2 — Core Authority", desc: "Medium difficulty, 3-6 month investment" },
    { tier: 3, title: "Tier 3 — Long-term Goals", desc: "High volume but harder, 6-12 months" },
    { tier: 4, title: "Tier 4 — Supporting Content", desc: "Informational; fuels the strategy above" },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardTitle>AI analysis</CardTitle>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <div className="text-xs font-medium uppercase text-slate-500">Detected business type</div>
            <div className="mt-1 text-base font-medium text-slate-900">{strategy.detectedBusinessType}</div>
            <div className="mt-3 text-xs font-medium uppercase text-slate-500">Audience insight</div>
            <p className="mt-1 text-sm text-slate-700">{strategy.audienceInsight}</p>
          </div>
          <div>
            <div className="text-xs font-medium uppercase text-slate-500">Recommended keyword mix</div>
            <MixBar mix={strategy.recommendedMix} />
            <p className="mt-2 text-sm text-slate-700">{strategy.recommendedMix.rationale}</p>
          </div>
        </div>
        {strategy.warnings.length > 0 && (
          <div className="mt-4 rounded-md bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-900">
            <div className="font-medium">Heads-up</div>
            <ul className="mt-1 list-disc pl-5 space-y-0.5">
              {strategy.warnings.map((w, i) => (<li key={i}>{w}</li>))}
            </ul>
          </div>
        )}
      </Card>

      {tiers.map((t) => {
        const list = strategy.keywords.filter((k) => k.tier === t.tier);
        if (list.length === 0) return null;
        return (
          <Card key={t.tier}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{t.title}</h3>
                <p className="text-sm text-slate-600">{t.desc}</p>
              </div>
              <button onClick={() => onTrackTier(t.tier)} className="btn-secondary">
                <Plus className="h-4 w-4" /> Track all
              </button>
            </div>
            <KeywordTable items={list} trackedPhrases={trackedPhrases} onTrack={onTrack} />
          </Card>
        );
      })}
    </div>
  );
}

function MixBar({ mix }: { mix: KeywordResearchResult["recommendedMix"] }) {
  return (
    <div className="mt-2 space-y-2">
      <div className="flex h-3 w-full overflow-hidden rounded-full">
        <div className="bg-emerald-500" style={{ width: `${mix.longTailPct}%` }} title={`Long-tail ${mix.longTailPct}%`} />
        <div className="bg-blue-500" style={{ width: `${mix.mediumTailPct}%` }} title={`Medium-tail ${mix.mediumTailPct}%`} />
        <div className="bg-amber-500" style={{ width: `${mix.shortTailPct}%` }} title={`Short-tail ${mix.shortTailPct}%`} />
      </div>
      <div className="flex justify-between text-xs">
        <span className="text-emerald-700">Long-tail {mix.longTailPct}%</span>
        <span className="text-blue-700">Medium {mix.mediumTailPct}%</span>
        <span className="text-amber-700">Short-tail {mix.shortTailPct}%</span>
      </div>
    </div>
  );
}

function KeywordTable({
  items,
  trackedPhrases,
  onTrack,
}: {
  items: SuggestedKeyword[];
  trackedPhrases: Set<string>;
  onTrack: (k: SuggestedKeyword) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200">
            <th className="py-2 pr-3">Keyword</th>
            <th className="py-2 pr-3">Type</th>
            <th className="py-2 pr-3">Intent</th>
            <th className="py-2 pr-3 text-right">Volume</th>
            <th className="py-2 pr-3 text-right">Difficulty</th>
            <th className="py-2 pr-3 text-right">Score</th>
            <th className="py-2 pr-3">Why</th>
            <th className="py-2 pr-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((k, i) => {
            const isTracked = trackedPhrases.has(k.phrase.toLowerCase());
            return (
              <tr key={i}>
                <td className="py-3 pr-3 font-medium text-slate-900">{k.phrase}</td>
                <td className="py-3 pr-3 text-slate-600">{k.type.replace("_", " ")}</td>
                <td className="py-3 pr-3 text-slate-600">{k.intent}</td>
                <td className="py-3 pr-3 text-right text-slate-700">{formatNumber(k.searchVolume)}/mo</td>
                <td className={cn("py-3 pr-3 text-right font-medium", difficultyColor(k.difficulty))}>{k.difficulty}</td>
                <td className="py-3 pr-3 text-right">
                  <Badge className="bg-emerald-100 text-emerald-800">{k.opportunityScore}</Badge>
                </td>
                <td className="py-3 pr-3 text-slate-600 max-w-sm">
                  <span className="line-clamp-2">{k.reasoning}</span>
                </td>
                <td className="py-3 pr-3 text-right">
                  {isTracked ? (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                      <Check className="h-3.5 w-3.5" /> Tracked
                    </span>
                  ) : (
                    <button onClick={() => onTrack(k)} className="btn-ghost px-2 py-1 text-xs">
                      <Plus className="h-3.5 w-3.5" /> Track
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function TrackedTab({ tracked }: { tracked: Keyword[] }) {
  if (tracked.length === 0) {
    return <Card>No tracked keywords yet. Open the Suggestions tab and add some.</Card>;
  }
  const grouped: Record<number, Keyword[]> = { 1: [], 2: [], 3: [], 4: [] };
  for (const k of tracked) {
    grouped[k.tier ?? 4].push(k);
  }
  return (
    <div className="space-y-4">
      {([1, 2, 3, 4] as const).map((tier) =>
        grouped[tier].length === 0 ? null : (
          <Card key={tier}>
            <CardTitle>{tierLabel(tier)} <span className="text-sm font-normal text-slate-500">({grouped[tier].length})</span></CardTitle>
            <ul className="divide-y divide-slate-100">
              {grouped[tier].map((k) => (
                <li key={k.id} className="flex items-center justify-between py-3">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 truncate">{k.phrase}</div>
                    <div className="text-xs text-slate-500">
                      {k.type?.replace("_", " ")} · {k.intent} · Volume {formatNumber(k.searchVolume)}/mo
                    </div>
                    {k.reasoning && <p className="mt-1 text-xs text-slate-600 line-clamp-2">{k.reasoning}</p>}
                  </div>
                  <div className="flex items-center gap-3 pl-4">
                    <span className={cn("text-sm font-medium", difficultyColor(k.difficulty))}>
                      KD {k.difficulty ?? "—"}
                    </span>
                    <Badge className={tierColor(k.tier)}>{tierLabel(k.tier)}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )
      )}
    </div>
  );
}

function StrategyTab({ strategy }: { strategy: KeywordResearchResult }) {
  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>Phased rollout plan</CardTitle>
        <div className="space-y-4">
          {strategy.monthlyStrategy.map((phase, i) => (
            <div key={i} className="border-l-2 border-brand-200 pl-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase text-brand-700">{phase.months}</span>
                <h4 className="font-semibold text-slate-900">{phase.phase}</h4>
              </div>
              <p className="mt-1 text-sm text-slate-700">{phase.focus}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {phase.targetKeywords.map((kw, j) => (
                  <span key={j} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{kw}</span>
                ))}
              </div>
              <p className="mt-2 text-xs italic text-slate-600">Expected: {phase.expectedOutcome}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardTitle>Content recommendations</CardTitle>
        <ul className="divide-y divide-slate-100">
          {strategy.contentRecommendations.map((c, i) => (
            <li key={i} className="py-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-slate-900">{c.title}</div>
                  <div className="text-xs text-slate-500 capitalize">{c.contentType.replace("_", " ")}</div>
                </div>
                <Badge className="bg-blue-100 text-blue-800">~{formatNumber(c.estimatedTraffic)}/mo</Badge>
              </div>
              <p className="mt-1 text-sm text-slate-700">{c.reasoning}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {c.targetKeywords.map((k, j) => (
                  <span key={j} className="text-xs text-slate-600">#{k}</span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function ChatTab({ businessId }: { businessId: string }) {
  const [msgs, setMsgs] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "Hi! Ask me anything about your local keyword strategy. Try: \"Should I target short-tail or long-tail first?\" or \"Is 'emergency plumber Brooklyn' worth pursuing?\"",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  async function send() {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setDraft("");
    const history = msgs;
    setMsgs([...msgs, { role: "user", content: text }]);
    try {
      const r = await fetch("/api/keywords/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId, message: text, history }),
      });
      const j = await r.json();
      setMsgs((m) => [...m, { role: "assistant", content: j.reply ?? j.error ?? "(no response)" }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: "assistant", content: `Error: ${(e as Error).message}` }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <Card className="flex flex-col h-[60vh]">
      <div className="flex-1 overflow-y-auto pr-2 space-y-3">
        {msgs.map((m, i) => (
          <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
            <div className={cn(
              "max-w-[80%] rounded-2xl px-4 py-2 text-sm whitespace-pre-wrap",
              m.role === "user" ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-800"
            )}>
              {m.content}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-slate-100 px-4 py-2 text-sm text-slate-600 inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> thinking…
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }}
          className="input"
          placeholder="Ask about a keyword, strategy, or competitor…"
          disabled={sending}
        />
        <button onClick={() => void send()} disabled={sending || !draft.trim()} className="btn-primary">
          <Send className="h-4 w-4" />
        </button>
      </div>
    </Card>
  );
}
