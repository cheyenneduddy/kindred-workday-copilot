import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { OutputPanel, PageHeader, Templates } from "@/components/shared";
import { genResearch, researchPrompt } from "@/lib/simulate";
import { useLocal } from "@/lib/use-local";

export const Route = createFileRoute("/research")({
  head: () => ({ meta: [{ title: "Research Assistant — AI Workplace Assistant" }, { name: "description", content: "Summaries, key findings, insights and recommendations from a topic or pasted article." }, { property: "og:title", content: "Research Assistant — AI Workplace Assistant" }, { property: "og:description", content: "Summaries, key findings, insights and recommendations from a topic or pasted article." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ResearchPage,
});

const empty = { topic: "", text: "", url: "", focus: "" };
const templates = [
  { label: "Market overview", ...empty, topic: "Remote work software market", focus: "growth drivers" },
  { label: "Policy brief", ...empty, topic: "Four-day work week", focus: "productivity impact" },
  { label: "Tech evaluation", ...empty, topic: "Adopting AI in customer support", focus: "risks and benefits" },
];

function ResearchPage() {
  const [f, setF] = useLocal("research-form", empty);
  const [out, setOut] = useLocal("research-out", "");
  const [seed, setSeed] = useState(0);
  const gen = (s: number) => { setSeed(s); setOut(genResearch(f, s)); };
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return (
    <div>
      <PageHeader title="AI Research Assistant" desc="Enter a topic, paste an article, or add a URL for reference." />
      <div className="grid gap-6 lg:grid-cols-2">
        <form className="space-y-4 rounded-2xl border bg-card p-5 shadow-soft" onSubmit={(e) => { e.preventDefault(); if (f.topic || f.text || f.url) gen(seed); }}>
          <Templates items={templates} onPick={(i) => { const { label: _l, ...t } = templates[i] ?? { label: "", ...empty }; setF(t); }} />
          <div><Label htmlFor="t">Topic</Label><Input id="t" value={f.topic} onChange={set("topic")} /></div>
          <div><Label htmlFor="a">Paste article text</Label><Textarea id="a" rows={6} value={f.text} onChange={set("text")} /></div>
          <div><Label htmlFor="u">Website URL</Label><Input id="u" type="url" value={f.url} onChange={set("url")} placeholder="https://…" /><p className="mt-1 text-xs text-muted-foreground">Demo mode: websites are not fetched. Paste the text above for a summary.</p></div>
          <div><Label htmlFor="fo">Focus (optional)</Label><Input id="fo" value={f.focus} onChange={set("focus")} /></div>
          <div className="flex gap-2"><Button type="submit">Analyse</Button><Button type="button" variant="outline" onClick={() => setF(empty)}>Reset form</Button></div>
        </form>
        <OutputPanel value={out} onChange={setOut} onRegenerate={() => gen(seed + 1)} onClear={() => setOut("")} prompt={researchPrompt(f)} />
      </div>
    </div>
  );
}
