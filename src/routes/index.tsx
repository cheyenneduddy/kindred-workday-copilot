import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { navItems } from "@/components/app-sidebar";
import { PageHeader } from "@/components/shared";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Dashboard — AI Workplace Assistant" }, { name: "description", content: "Your workplace productivity hub: emails, task plans and research summaries." }, { property: "og:title", content: "Dashboard — AI Workplace Assistant" }, { property: "og:description", content: "Your workplace productivity hub: emails, task plans and research summaries." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Index,
});

const descs = ["Draft complete emails in five tones from your subject and key points.", "Turn tasks and deadlines into a prioritised daily or weekly schedule.", "Summarise a topic or pasted article into findings and recommendations."];

function Index() {
  return (
    <div>
      <PageHeader title="Welcome back 👋" desc="Pick a tool to simplify today's work." />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {navItems.slice(1).map((i, n) => (
          <Link key={i.url} to={i.url} className="group rounded-2xl border bg-card p-6 shadow-soft transition hover:-translate-y-1 hover:border-ring">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-secondary-foreground"><i.icon className="h-5 w-5" /></div>
            <h2 className="text-lg font-semibold">{i.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{descs[n]}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">Open tool <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
          </Link>
        ))}
      </div>
    </div>
  );
}
