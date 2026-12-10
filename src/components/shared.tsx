import { Copy, RefreshCw, Trash2, ShieldAlert, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { DISCLAIMER } from "@/lib/simulate";

export function Disclaimer() {
  return (
    <div className="flex items-start gap-2 rounded-xl border bg-accent/60 p-3 text-xs text-accent-foreground">
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
      <p>{DISCLAIMER}</p>
    </div>
  );
}

export function PageHeader({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      <p className="mt-1 text-muted-foreground">{desc}</p>
    </div>
  );
}

export function Templates({ items, onPick }: { items: { label: string }[]; onPick: (i: number) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground"><Sparkles className="h-3 w-3" />Templates:</span>
      {items.map((t, i) => (
        <button key={t.label} type="button" onClick={() => onPick(i)} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground transition hover:opacity-80">{t.label}</button>
      ))}
    </div>
  );
}

export function OutputPanel({ value, onChange, onRegenerate, onClear, prompt }: { prompt?: string; value: string; onChange: (v: string) => void; onRegenerate: () => void; onClear: () => void }) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-soft">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold">Output</h2>
          <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-secondary-foreground">Simulated AI</span>
        </div>
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" disabled={!value} onClick={() => { void navigator.clipboard.writeText(value); toast.success("Copied to clipboard"); }}><Copy className="h-4 w-4" />Copy</Button>
          <Button size="sm" variant="ghost" disabled={!value} onClick={onRegenerate}><RefreshCw className="h-4 w-4" />Regenerate</Button>
          <Button size="sm" variant="ghost" disabled={!value} onClick={onClear}><Trash2 className="h-4 w-4" />Clear</Button>
        </div>
      </div>
      {prompt && <PromptBox prompt={prompt} />}
      {value ? (<>
        <Textarea aria-label="Generated output" value={value} onChange={(e) => onChange(e.target.value)} aria-describedby="edit-hint" className="min-h-[360px] font-mono text-sm leading-relaxed" />
        <p id="edit-hint" className="mt-2 text-xs text-muted-foreground">You can edit this output directly before copying.</p></>
      ) : (
        <div className="flex min-h-[200px] items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">Your generated result will appear here.</div>
      )}
    </div>
  );
}

export function PromptBox({ prompt }: { prompt: string }) {
  return (
    <details className="mb-3 rounded-xl border bg-muted/50 p-3 text-xs">
      <summary className="cursor-pointer font-medium">Structured AI prompt</summary>
      <pre className="mt-2 whitespace-pre-wrap font-mono text-muted-foreground">{prompt}</pre>
    </details>
  );
}
