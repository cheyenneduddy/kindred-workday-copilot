import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2, RefreshCw, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader, PromptBox, Templates } from "@/components/shared";
import { genPlan, planPrompt, type PlanItem, type Task } from "@/lib/simulate";
import { useLocal } from "@/lib/use-local";

export const Route = createFileRoute("/tasks")({
  head: () => ({ meta: [{ title: "Task Planner — AI Workplace Assistant" }, { name: "description", content: "Turn tasks, deadlines and priorities into a structured daily or weekly schedule." }, { property: "og:title", content: "Task Planner — AI Workplace Assistant" }, { property: "og:description", content: "Turn tasks, deadlines and priorities into a structured daily or weekly schedule." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: TasksPage,
});

const mk = (title: string, hours: number, urgent: boolean, important: boolean): Task => ({ id: Math.random().toString(36).slice(2), title, hours, deadline: "", urgent, important });
const templates = [
  { label: "Busy workday", tasks: () => [mk("Finish client report", 3, true, true), mk("Reply to emails", 1, true, false), mk("Plan next sprint", 2, false, true), mk("Tidy shared drive", 1, false, false)] },
  { label: "Project week", tasks: () => [mk("Design review", 4, false, true), mk("Build prototype", 12, true, true), mk("Stakeholder update", 2, true, false), mk("Write documentation", 6, false, true)] },
];

function TasksPage() {
  const [tasks, setTasks] = useLocal<Task[]>("plan-tasks", []);
  const [plan, setPlan] = useLocal<PlanItem[]>("plan-out", []);
  const [cfg, setCfg] = useLocal("plan-cfg", { mode: "daily" as "daily" | "weekly", hours: 8, start: 9 });
  const [draft, setDraft] = useState({ title: "", hours: "1", deadline: "", urgent: false, important: false });
  const add = () => { if (!draft.title.trim()) return; setTasks([...tasks, { ...mk(draft.title.trim(), Number(draft.hours) || 1, draft.urgent, draft.important), deadline: draft.deadline }]); setDraft({ title: "", hours: "1", deadline: "", urgent: false, important: false }); };
  const gen = () => setPlan(genPlan(tasks, cfg.mode, Math.max(1, cfg.hours), cfg.start));
  const done = plan.filter((p) => p.done).length;
  const days = [...new Set(plan.map((p) => p.day))];
  const copy = () => { void navigator.clipboard.writeText(days.map((d) => d + "\n" + plan.filter((p) => p.day === d).map((p) => `[${p.done ? "x" : " "}] ${p.time} ${p.title} (${p.priority})`).join("\n")).join("\n\n")); toast.success("Copied to clipboard"); };
  return (
    <div>
      <PageHeader title="AI Task Planner" desc="Add tasks, set your hours, and get a prioritised schedule." />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border bg-card p-5 shadow-soft">
          <Templates items={templates} onPick={(i) => setTasks(templates[i]?.tasks() ?? [])} />
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); add(); }}>
            <div className="sm:col-span-2"><Label htmlFor="tt">Task</Label><Input id="tt" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="e.g. Prepare presentation" /></div>
            <div><Label htmlFor="th">Hours</Label><Input id="th" type="number" min="0.5" step="0.5" value={draft.hours} onChange={(e) => setDraft({ ...draft, hours: e.target.value })} /></div>
            <div><Label htmlFor="td">Deadline</Label><Input id="td" type="date" value={draft.deadline} onChange={(e) => setDraft({ ...draft, deadline: e.target.value })} /></div>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={draft.urgent} onCheckedChange={(v) => setDraft({ ...draft, urgent: v === true })} />Urgent</label>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={draft.important} onCheckedChange={(v) => setDraft({ ...draft, important: v === true })} />Important</label>
            <Button type="submit" variant="secondary" className="sm:col-span-2"><Plus className="h-4 w-4" />Add task</Button>
          </form>
          <ul className="space-y-2">
            {tasks.map((t) => (
              <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
                <span className="truncate">{t.title} · {t.hours}h{t.deadline && ` · due ${t.deadline}`}{t.urgent && " · urgent"}{t.important && " · important"}</span>
                <button aria-label={`Remove ${t.title}`} onClick={() => setTasks(tasks.filter((x) => x.id !== t.id))}><Trash2 className="h-4 w-4 text-muted-foreground" /></button>
              </li>
            ))}
          </ul>
          <div className="grid gap-3 sm:grid-cols-3">
            <div><Label>Plan type</Label><div className="mt-1 flex gap-1">{(["daily", "weekly"] as const).map((m) => <Button key={m} type="button" size="sm" variant={cfg.mode === m ? "default" : "outline"} className="capitalize" onClick={() => setCfg({ ...cfg, mode: m })}>{m}</Button>)}</div></div>
            <div><Label htmlFor="wh">Hours / day</Label><Input id="wh" type="number" min="1" max="16" value={cfg.hours} onChange={(e) => setCfg({ ...cfg, hours: Number(e.target.value) })} /></div>
            <div><Label htmlFor="ws">Start hour</Label><Input id="ws" type="number" min="0" max="20" value={cfg.start} onChange={(e) => setCfg({ ...cfg, start: Number(e.target.value) })} /></div>
          </div>
          <Button onClick={gen} disabled={!tasks.length}>Generate schedule</Button>
        </div>
        <div className="rounded-2xl border bg-card p-5 shadow-soft">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2"><h2 className="font-semibold">Schedule</h2><span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-secondary-foreground">Simulated AI</span>{plan.length > 0 && <span className="text-xs text-muted-foreground">{done}/{plan.length} done</span>}</div>
            <div className="flex gap-1">
              <Button size="sm" variant="ghost" disabled={!plan.length} onClick={copy}><Copy className="h-4 w-4" />Copy</Button>
              <Button size="sm" variant="ghost" disabled={!plan.length} onClick={gen}><RefreshCw className="h-4 w-4" />Regenerate</Button>
              <Button size="sm" variant="ghost" disabled={!plan.length} onClick={() => setPlan([])}><Trash2 className="h-4 w-4" />Clear</Button>
            </div>
          </div>
          <PromptBox prompt={planPrompt(tasks, cfg.mode, cfg.hours, cfg.start)} />
          {!plan.length ? <div className="flex min-h-[200px] items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">Your schedule will appear here.</div> : days.map((d) => (
            <div key={d} className="mb-4">
              <h3 className="mb-2 text-sm font-semibold text-muted-foreground">{d}</h3>
              <ul className="space-y-2">
                {plan.filter((p) => p.day === d).map((p) => (
                  <li key={p.id} className="flex items-center gap-3 rounded-lg border px-3 py-2">
                    <Checkbox aria-label={`Mark ${p.title} done`} checked={p.done} onCheckedChange={(v) => setPlan(plan.map((x) => x.id === p.id ? { ...x, done: v === true } : x))} />
                    <span className="w-24 shrink-0 text-xs text-muted-foreground">{p.time}</span>
                    <Input aria-label="Edit task" value={p.title} onChange={(e) => setPlan(plan.map((x) => x.id === p.id ? { ...x, title: e.target.value } : x))} className={`h-8 min-w-0 border-0 px-1 shadow-none ${p.done ? "line-through opacity-60" : ""}`} />
                    <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground">{p.priority}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
