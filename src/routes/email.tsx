import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { OutputPanel, PageHeader, Templates } from "@/components/shared";
import { genEmail, emailPrompt, type Tone } from "@/lib/simulate";
import { useLocal } from "@/lib/use-local";

export const Route = createFileRoute("/email")({
  head: () => ({ meta: [{ title: "Email Generator — AI Workplace Assistant" }, { name: "description", content: "Generate complete emails in formal, casual, friendly, professional or persuasive tones." }, { property: "og:title", content: "Email Generator — AI Workplace Assistant" }, { property: "og:description", content: "Generate complete emails in formal, casual, friendly, professional or persuasive tones." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: EmailPage,
});

const tones: Tone[] = ["formal", "casual", "friendly", "professional", "persuasive"];
const templates = [
  { label: "Meeting request", recipient: "Alex", subject: "Request for a project meeting", purpose: "scheduling a meeting to review the Q3 project plan", points: "Available Tue–Thu afternoon\n30 minutes\nAgenda: timeline and budget", tone: "professional" as Tone },
  { label: "Follow-up", recipient: "Jordan", subject: "Following up on our conversation", purpose: "following up on last week's proposal", points: "Recap of proposal\nAsk for feedback by Friday", tone: "friendly" as Tone },
  { label: "Sales pitch", recipient: "Ms. Patel", subject: "Save 10 hours a week with our tool", purpose: "introducing our workflow automation service", points: "Free 14-day trial\nUsed by 200+ teams", tone: "persuasive" as Tone },
];
const empty = { recipient: "", subject: "", purpose: "", points: "", tone: "professional" as Tone };

function EmailPage() {
  const [f, setF] = useLocal("email-form", empty);
  const [out, setOut] = useLocal("email-out", "");
  const [seed, setSeed] = useState(0);
  const gen = (s: number) => { setSeed(s); setOut(genEmail(f, s)); };
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return (
    <div>
      <PageHeader title="Smart Email Generator" desc="Describe your email and choose a tone." />
      <div className="grid gap-6 lg:grid-cols-2">
        <form className="space-y-4 rounded-2xl border bg-card p-5 shadow-soft" onSubmit={(e) => { e.preventDefault(); gen(seed); }}>
          <Templates items={templates} onPick={(i) => { const { label: _l, ...t } = templates[i] ?? { label: "", ...empty }; setF(t); }} />
          <div><Label htmlFor="r">Recipient name</Label><Input id="r" value={f.recipient} onChange={set("recipient")} placeholder="e.g. Alex" /></div>
          <div><Label htmlFor="s">Subject</Label><Input id="s" required value={f.subject} onChange={set("subject")} /></div>
          <div><Label htmlFor="p">Purpose</Label><Input id="p" required value={f.purpose} onChange={set("purpose")} placeholder="e.g. requesting a project update" /></div>
          <div><Label htmlFor="k">Key information (one per line)</Label><Textarea id="k" rows={4} value={f.points} onChange={set("points")} /></div>
          <div>
            <Label>Tone</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {tones.map((t) => (
                <button type="button" key={t} onClick={() => setF({ ...f, tone: t })} className={`rounded-full border px-3 py-1 text-sm capitalize transition ${f.tone === t ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-accent"}`}>{t}</button>
              ))}
            </div>
          </div>
          <div className="flex gap-2"><Button type="submit">Generate email</Button><Button type="button" variant="outline" onClick={() => setF(empty)}>Reset form</Button></div>
        </form>
        <OutputPanel value={out} onChange={setOut} onRegenerate={() => gen(seed + 1)} onClear={() => setOut("")} prompt={emailPrompt(f)} />
      </div>
    </div>
  );
}
