// Simulated AI output for demo purposes only. No external calls.
export const DISCLAIMER =
  "AI-generated content may contain inaccuracies or bias. Always review and verify information before professional use. Avoid sharing confidential or sensitive information.";

export type Tone = "formal" | "casual" | "friendly" | "professional" | "persuasive";

const pick = <T,>(arr: T[], seed: number): T => arr[seed % arr.length] as T;

export function genEmail(o: { recipient: string; subject: string; purpose: string; points: string; tone: Tone }, seed: number) {
  const name = o.recipient.trim() || "there";
  const greet: Record<Tone, string[]> = {
    formal: [`Dear ${name},`, `Dear ${name},`],
    casual: [`Hey ${name},`, `Hi ${name}!`],
    friendly: [`Hi ${name},`, `Hello ${name}, hope you're well!`],
    professional: [`Hello ${name},`, `Good day ${name},`],
    persuasive: [`Hi ${name},`, `Dear ${name},`],
  };
  const open: Record<Tone, string[]> = {
    formal: ["I am writing to you regarding", "Please allow me to address"],
    casual: ["Just a quick note about", "Wanted to touch base on"],
    friendly: ["I wanted to reach out about", "I'm getting in touch about"],
    professional: ["I'm reaching out regarding", "I'd like to follow up on"],
    persuasive: ["I'd love your support with", "Here's an opportunity worth your attention:"],
  };
  const close: Record<Tone, string[]> = {
    formal: ["I look forward to your response.\n\nYours sincerely,", "Thank you for your consideration.\n\nKind regards,"],
    casual: ["Let me know what you think!\n\nCheers,", "Talk soon,"],
    friendly: ["Thanks so much, and have a great day!\n\nWarm regards,", "Looking forward to hearing from you!\n\nBest,"],
    professional: ["Please let me know if you have any questions.\n\nBest regards,", "Thank you for your time.\n\nRegards,"],
    persuasive: ["Could we set up a quick call this week to move forward?\n\nBest regards,", "I'm confident this will pay off — shall we proceed?\n\nKind regards,"],
  };
  const pts = o.points.split("\n").map((p) => p.trim()).filter(Boolean);
  const body = pts.length ? "\n\nKey points:\n" + pts.map((p) => `• ${p}`).join("\n") : "";
  return `Subject: ${o.subject || "(No subject)"}\n\n${pick(greet[o.tone], seed)}\n\n${pick(open[o.tone], seed)} ${o.purpose.trim() || "the matter below"}.${body}\n\n${pick(close[o.tone], seed)}\n[Your name]`;
}

export type Task = { id: string; title: string; hours: number; deadline: string; urgent: boolean; important: boolean };
export type PlanItem = { id: string; day: string; time: string; title: string; priority: string; done: boolean };

export function genPlan(tasks: Task[], mode: "daily" | "weekly", hoursPerDay: number, startHour: number): PlanItem[] {
  const score = (t: Task) => (t.urgent ? 2 : 0) + (t.important ? 3 : 0) - (t.deadline ? new Date(t.deadline).getTime() / 1e13 : 0.5);
  const label = (t: Task) => (t.urgent && t.important ? "Do first" : t.important ? "Schedule" : t.urgent ? "Quick win" : "Later");
  const sorted = [...tasks].sort((a, b) => score(b) - score(a));
  const days = mode === "daily" ? ["Today"] : ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  const out: PlanItem[] = [];
  let d = 0, used = 0;
  const fmt = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;
  for (const t of sorted) {
    let left = Math.max(0.5, t.hours);
    while (left > 0 && d < days.length) {
      const chunk = Math.min(left, hoursPerDay - used);
      if (chunk <= 0) { d++; used = 0; continue; }
      const s = startHour + used;
      out.push({ id: `${t.id}-${out.length}`, day: days[d] ?? "", time: `${fmt(s)}–${fmt(s + chunk)}`, title: t.title, priority: label(t), done: false });
      used += chunk; left -= chunk;
    }
    if (d >= days.length && left > 0) out.push({ id: `${t.id}-x`, day: "Unscheduled", time: "—", title: left < Math.max(0.5, t.hours) ? `${t.title} (${left}h left over — not enough time)` : `${t.title} (${left}h — no time left in this plan)`, priority: label(t), done: false });
  }
  return out;
}

export function genResearch(o: { topic: string; text: string; url: string; focus: string }, seed: number) {
  const subject = o.topic.trim() || (o.url ? o.url : "the provided text");
  const sentences = o.text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 30);
  const findings = sentences.length
    ? sentences.slice(seed % 2, (seed % 2) + 4).map((s) => `• ${s}`)
    : [`• ${subject} is shaped by evolving practices, tools and stakeholder expectations.`, `• Adoption often depends on cost, skills and organisational readiness.`, `• Measurable outcomes and clear ownership tend to predict success.`];
  const note = o.url && !o.text ? `\nNote: This demo cannot open websites. The URL (${o.url}) was not visited; paste the article text for a text-based summary.\n` : "";
  return `[SIMULATED RESULT — demo only, not real AI analysis]\n${note}\nSUMMARY\nAn overview of ${subject}${o.focus ? `, focusing on ${o.focus}` : ""}. ${sentences[0] ?? "This general outline is a template-based placeholder to illustrate the output format."}\n\nKEY FINDINGS\n${findings.join("\n")}\n\nINSIGHTS\n• Look for trade-offs between speed and quality.\n• Consider who benefits and who bears the risk.\n• Verify claims against primary sources.\n\nRECOMMENDATIONS\n1. Define a clear goal and success metric for ${subject}.\n2. Start with a small pilot and gather feedback.\n3. Review findings with a subject-matter expert before acting.`;
}

// Structured prompts shown to the user (what a real AI would be sent).
export const emailPrompt = (o: { recipient: string; subject: string; purpose: string; points: string; tone: Tone }) =>
  `ROLE: You are a workplace email assistant.\nTASK: Write a complete email.\nRECIPIENT: ${o.recipient || "-"}\nSUBJECT: ${o.subject || "-"}\nPURPOSE: ${o.purpose || "-"}\nKEY POINTS:\n${o.points || "-"}\nTONE: ${o.tone}\nFORMAT: Subject line, greeting, body, bullet key points, sign-off.`;
export const planPrompt = (tasks: Task[], mode: string, hours: number, start: number) =>
  `ROLE: You are a productivity planner.\nTASK: Build a ${mode} schedule.\nAVAILABLE: ${hours}h per day from ${start}:00\nTASKS:\n${tasks.map((t) => `- ${t.title} | ${t.hours}h | due ${t.deadline || "none"} | urgent: ${t.urgent ? "yes" : "no"} | important: ${t.important ? "yes" : "no"}`).join("\n") || "-"}\nRULES: Prioritise urgent + important first, respect deadlines, flag tasks that don't fit.`;
export const researchPrompt = (o: { topic: string; text: string; url: string; focus: string }) =>
  `ROLE: You are a research analyst.\nTASK: Analyse the source below.\nTOPIC: ${o.topic || "-"}\nURL: ${o.url || "-"}\nFOCUS: ${o.focus || "-"}\nSOURCE TEXT: ${o.text ? o.text.slice(0, 200) + (o.text.length > 200 ? "…" : "") : "-"}\nFORMAT: Summary, Key findings, Insights, Recommendations.`;
